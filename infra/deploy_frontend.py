"""Build SDMS and publish to Amplify Hosting or a private S3 + CloudFront stack."""

import argparse
from io import BytesIO
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from zipfile import ZIP_DEFLATED, ZipFile

import boto3
from botocore.exceptions import BotoCoreError, ClientError, WaiterError

INFRA = Path(__file__).resolve().parent
FRONTEND = INFRA.parent / "frontend"
TEMPLATE = INFRA / "frontend.yaml"
OWNER = {"Key": "sdms:component", "Value": "react-frontend"}
CONTENT_TYPES = {
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".woff2": "font/woff2",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
}


def build():
    npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    if not npm:
        raise RuntimeError("Install Node.js and npm first.")
    # Override any direct API URL left in PowerShell or frontend/.env.local.
    env = dict(os.environ, VITE_API_BASE_URL="/api")
    for args in (["ci", "--include=dev", "--no-audit", "--no-fund"], ["test"], ["run", "build"]):
        subprocess.run([npm, *args], cwd=FRONTEND, env=env, check=True)
    return release_files(FRONTEND / "dist")


def release_files(dist):
    """Allow only the current Vite build layout, never source files or .env."""
    if dist.is_symlink():
        raise ValueError(f"Unexpected symlink: {dist}")
    index = dist / "index.html"
    assets = []
    for path in sorted(dist.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Unexpected symlink: {path}")
        if path.is_dir() or path == index:
            continue
        if (path.parent != dist / "assets" or path.suffix not in CONTENT_TYPES
                or not re.fullmatch(r"[\w.-]+-[\w-]{8,}", path.stem)):
            raise ValueError(f"Unexpected build file: {path}")
        assets.append(path)
    html = index.read_text(encoding="utf-8")
    if not any(p.suffix == ".js" and f'"/assets/{p.name}"' in html for p in assets):
        raise ValueError("No Vite JavaScript entry in index.html")
    # Publish the entry point last so an incomplete upload leaves the previous site usable.
    return [*assets, index]


def backend_parameters(api_url, region):
    match = re.fullmatch(
        rf"https://([a-z0-9]{{10}})\.execute-api\.{re.escape(region)}\.amazonaws\.com/(dev|staging|prod)/?",
        api_url,
    )
    if not match:
        raise ValueError("Expected the SAM ApiUrl for the selected region with a stage.")
    return [{"ParameterKey": "RestApiId", "ParameterValue": match[1]},
            {"ParameterKey": "Stage", "ParameterValue": match[2]}]


def outputs(stack):
    return {item["OutputKey"]: item["OutputValue"] for item in stack.get("Outputs", [])}


def site_stack(cf, name):
    try:
        stack = cf.describe_stacks(StackName=name)["Stacks"][0]
    except ClientError as exc:
        error = exc.response["Error"]
        if error["Code"] == "ValidationError" and "does not exist" in error["Message"]:
            return None
        raise
    if OWNER not in stack.get("Tags", []):
        raise RuntimeError(f"Refusing to modify unrelated stack {name}.")
    if stack["StackStatus"] not in {"CREATE_COMPLETE", "UPDATE_COMPLETE", "UPDATE_ROLLBACK_COMPLETE"}:
        raise RuntimeError(f"Check CloudFormation Events for {name}: {stack['StackStatus']}")
    return stack


def provision(cf, name, parameters, use_oai=False):
    existing = site_stack(cf, name)
    access = "OAI" if use_oai else "OAC"
    if existing:
        previous = {p["ParameterKey"]: p["ParameterValue"] for p in existing.get("Parameters", [])}
        access = previous.get("OriginAccess", "OAC")
        if use_oai and access != "OAI":
            raise RuntimeError("Refusing to switch a live OAC stack to OAI. Omit --use-oai.")
    parameters = [*parameters, {"ParameterKey": "OriginAccess", "ParameterValue": access}]
    print(f"CloudFront origin access: {access}")
    options = dict(StackName=name, TemplateBody=TEMPLATE.read_text(encoding="utf-8"),
                   Parameters=parameters, Tags=[OWNER])
    if existing is None:
        cf.create_stack(**options)
        waiter = "stack_create_complete"
    else:
        try:
            cf.update_stack(**options)
        except ClientError as exc:
            error = exc.response["Error"]
            if error["Code"] == "ValidationError" and "No updates are to be performed" in error["Message"]:
                return outputs(existing)
            raise
        waiter = "stack_update_complete"
    print(f"Waiting for {name}. Follow Events in CloudFormation.", flush=True)
    try:
        cf.get_waiter(waiter).wait(StackName=name)
    except WaiterError as exc:
        try:
            events = cf.describe_stack_events(StackName=name)["StackEvents"]
        except (BotoCoreError, ClientError):
            raise exc
        for event in events:
            if event["ResourceType"] == "AWS::CloudFormation::Stack":
                if event["ResourceStatus"] in {"CREATE_IN_PROGRESS", "UPDATE_IN_PROGRESS"}:
                    break
                continue
            reason = event.get("ResourceStatusReason", "")
            if event["ResourceStatus"] in {"CREATE_FAILED", "UPDATE_FAILED"} and reason and "cancel" not in reason.lower():
                raise RuntimeError(f"{name} / {event['LogicalResourceId']}: {reason}") from exc
        raise
    return outputs(site_stack(cf, name))


def upload(s3, bucket, files):
    for path in files:
        entry = path.name == "index.html"
        key = "index.html" if entry else "assets/" + path.name
        print(f"Uploading {key}")
        s3.put_object(
            Bucket=bucket, Key=key, Body=path.read_bytes(),
            ContentType="text/html; charset=utf-8" if entry else CONTENT_TYPES[path.suffix],
            CacheControl="no-store" if entry else "public,max-age=31536000,immutable",
        )


def amplify_rules(api_url):
    """Proxy the API paths only. Keep index.html and Vite assets on Amplify."""
    paths = ["/api/<*>", "/health"]
    for resource in ("buildings", "room-types", "rooms", "beds", "utility-rates",
                     "utility-readings", "maintenance-requests"):
        paths.extend([f"/{resource}", f"/{resource}/<*>"])
    return [{"source": path, "target": api_url.rstrip("/") + path, "status": "200"}
            for path in paths]


def amplify_target(client, name, stage, api_url, create):
    tags = {"Project": "SDMS", "Component": "React"}
    rules = amplify_rules(api_url)
    ids = [app["appId"] for page in client.get_paginator("list_apps").paginate()
           for app in page["apps"] if app["name"] == name]
    if len(ids) > 1:
        raise RuntimeError(f"Multiple Amplify apps named {name}. Check the AWS account.")
    if ids:
        app = client.get_app(appId=ids[0])["app"]
    elif create:
        app = client.create_app(name=name, platform="WEB", customRules=rules, tags=tags)["app"]
    else:
        raise RuntimeError(f"Amplify app {name} not found.")
    if (app.get("repository") or app["platform"] != "WEB"
            or not tags.items() <= app.get("tags", {}).items()
            or app.get("customRules") != rules):
        raise RuntimeError(f"Check Amplify ownership and API rewrites for {name}. No upload.")
    target = {"appId": app["appId"], "branchName": stage}
    try:
        client.get_branch(**target)
    except client.exceptions.NotFoundException:
        if not create:
            raise
        stages = {"dev": "DEVELOPMENT", "staging": "BETA", "prod": "PRODUCTION"}
        client.create_branch(**target, stage=stages[stage], enableAutoBuild=False)
    return target, f"https://{stage}.{app['defaultDomain']}"


def publish_amplify(client, target, files):
    # Only include the validated build files, with index.html at the ZIP root.
    archive = BytesIO()
    with ZipFile(archive, "w", ZIP_DEFLATED) as bundle:
        for file in files:
            bundle.write(file, file.relative_to(files[-1].parent).as_posix())
    job = client.create_deployment(**target)
    # Keep the temporary signed upload URL out of logs and exception messages.
    request = Request(job["zipUploadUrl"], data=archive.getvalue(), method="PUT",
                      headers={"Content-Type": "application/zip"})
    try:
        with urlopen(request, timeout=60) as response:
            if response.status != 200:
                raise RuntimeError(f"Amplify ZIP upload returned HTTP {response.status}")
    except URLError:
        raise RuntimeError("Amplify ZIP upload failed. Check connectivity and retry.") from None
    job_id = job["jobId"]
    client.start_deployment(**target, jobId=job_id)
    print(f"Amplify job {job_id} started", flush=True)
    for _ in range(90):
        status = client.get_job(**target, jobId=job_id)["job"]["summary"]["status"]
        if status == "SUCCEED":
            print(f"Amplify job {job_id}: {status}")
            return
        if status in {"FAILED", "CANCELLED", "CANCELLING"}:
            raise RuntimeError(f"Amplify job {job_id}: {status}. Check Deployments.")
        time.sleep(10)
    raise RuntimeError(f"Check Amplify job {job_id} before deploying again.")


def check_site(url, index=None):
    with urlopen(url + "/", timeout=15) as response:
        body = response.read()
        if response.status != 200 or b'id="root"' not in body:
            raise RuntimeError("Unexpected homepage")
        if index and body != index.read_bytes():
            raise RuntimeError("The site is not serving the new index.html yet")
    script = re.search(r'src="(/assets/[\w.-]+\.js)"', body.decode())
    if not script:
        raise RuntimeError("Missing JavaScript entry")
    with urlopen(url + script[1], timeout=15) as response:
        if response.status != 200 or "javascript" not in response.headers.get_content_type():
            raise RuntimeError("Invalid JavaScript response")
    # Anonymous reads exercise both API families without sending a JWT or writing data.
    for path in ("/api/auth/me", "/rooms/summary", "/health"):
        try:
            with urlopen(url + path, timeout=15):
                raise RuntimeError(f"Expected HTTP 401 from {path}")
        except HTTPError as exc:
            with exc:
                if exc.code != 401 or json.load(exc) != {"error": "Authentication required"}:
                    raise RuntimeError(f"Unexpected API response at {path}: HTTP {exc.code}") from exc
    print("OK: HTML and JavaScript 200, protected SDMS routes 401 without a JWT.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--deploy", action="store_true", help="Create/update AWS resources and publish")
    mode.add_argument("--verify", action="store_true", help="Only check an existing frontend")
    hosting = parser.add_mutually_exclusive_group()
    hosting.add_argument("--amplify", action="store_true", help="Use Amplify Hosting in Learner Lab")
    hosting.add_argument("--use-oai", action="store_true", help="Use legacy CloudFront OAI for a new private S3 origin")
    parser.add_argument("--backend-stack", default="sdms-dev")
    parser.add_argument("--profile", help="AWS profile (default: standard credential chain)")
    parser.add_argument("--region", default="us-east-1")
    args = parser.parse_args()
    if args.use_oai and not args.deploy:
        parser.error("--use-oai requires --deploy")
    if not args.deploy and not args.verify:
        print(f"Local build OK: {len(build())} files. No AWS changes.")
        return

    name = args.backend_stack + "-frontend"
    session = boto3.Session(profile_name=args.profile, region_name=args.region)
    cf = session.client("cloudformation")
    if args.verify and not args.amplify:
        stack = site_stack(cf, name)
        if not stack:
            raise RuntimeError(f"Frontend stack {name} does not exist.")
        url = outputs(stack)["WebsiteUrl"]
        print(url)
        check_site(url)
        return

    backend = cf.describe_stacks(StackName=args.backend_stack)["Stacks"][0]
    api_url = outputs(backend).get("ApiUrl", "")
    parameters = backend_parameters(api_url, args.region)
    if args.amplify:
        name = args.backend_stack + "-web"
        client = session.client("amplify")
        stage = api_url.rstrip("/").split("/")[-1]
        if args.deploy:
            files = build()
        target, url = amplify_target(client, name, stage, api_url, create=args.deploy)
        print(f"Amplify: {name} / {stage}   Frontend: {url}", flush=True)
        if args.verify:
            check_site(url)
            return
        publish_amplify(client, target, files)
    else:
        print(f"Deploying {name} using {backend['StackId']}", flush=True)
        files = build()
        site = provision(cf, name, parameters, use_oai=args.use_oai)
        url = site["WebsiteUrl"]
        print(f"Frontend: {url}   Backend: {site['BackendUrl']}", flush=True)
        upload(session.client("s3"), site["BucketName"], files)
    for attempt in range(6):
        try:
            check_site(url, files[-1])
            return
        except (URLError, TimeoutError, RuntimeError) as exc:
            if attempt == 5:
                raise
            print(f"Waiting for website: {exc}", flush=True)
            time.sleep(10)


if __name__ == "__main__":
    try:
        main()
    except (BotoCoreError, ClientError, OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Frontend: {exc}")
