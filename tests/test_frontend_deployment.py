"""Check the release process locally without an AWS account or a real database."""

from fnmatch import fnmatchcase
from io import BytesIO
import re
from unittest.mock import MagicMock, Mock
from urllib.error import HTTPError

import pytest
from botocore.exceptions import ClientError

from infra import deploy_frontend as deploy

REGION = "us-east-1"
API_URL = "https://abcde12345.execute-api.us-east-1.amazonaws.com/dev"
SITE = "https://frontend.example.org"
HTML = b'<div id="root"></div><script src="/assets/index-abc12345.js"></script>'


def test_cloudfront_covers_sam_api_routes():
    sam = (deploy.INFRA / "template.yaml").read_text(encoding="utf-8")
    routes = re.findall(r"Path: (/\S+)\s+Method: (\w+)", sam)
    assert ("/api/{proxy+}", "ANY") in routes
    template = deploy.TEMPLATE.read_text(encoding="utf-8")
    behaviors = template.split("- PathPattern: ")[1:]
    for route, method in routes:
        path = route.replace("{id}", "12").replace("{proxy+}", "auth/me")
        behavior = next(b for b in behaviors if fnmatchcase(path, b.splitlines()[0]))
        assert "TargetOriginId: Backend" in behavior, route
        assert "CachePolicyId: 4135ea2d-6df8-44a3-9df3-4b5a84be39ad" in behavior
        assert "OriginRequestPolicyId: b689b0a8-53d0-40ab-baf2-68738e2966ac" in behavior
        allowed = re.search(r"AllowedMethods: \[([^\]]+)\]", behavior)[1].split(", ")
        expected = {"GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"} if method == "ANY" else {method}
        assert expected | {"OPTIONS"} <= set(allowed), route


def test_backend_parameters():
    assert deploy.backend_parameters(API_URL + "/", REGION) == [
        {"ParameterKey": "RestApiId", "ParameterValue": "abcde12345"},
        {"ParameterKey": "Stage", "ParameterValue": "dev"},
    ]
    for url in (API_URL + "/api", API_URL.replace(REGION, "us-west-2"), SITE, ""):
        with pytest.raises(ValueError):
            deploy.backend_parameters(url, REGION)


@pytest.fixture
def dist(tmp_path):
    (tmp_path / "assets").mkdir()
    (tmp_path / "assets" / "index-abc12345.js").write_bytes(b"console.log(1)")
    (tmp_path / "index.html").write_bytes(HTML)
    return tmp_path


def test_default_command_builds_same_origin_without_aws(dist, monkeypatch):
    monkeypatch.setattr(deploy.sys, "argv", ["deploy_frontend.py"])
    monkeypatch.setattr(deploy.shutil, "which", lambda _: "npm")
    monkeypatch.setattr(deploy, "release_files", lambda _: [dist / "index.html"])
    monkeypatch.setenv("VITE_API_BASE_URL", API_URL)
    run, session = Mock(), Mock()
    monkeypatch.setattr(deploy.subprocess, "run", run)
    monkeypatch.setattr(deploy.boto3, "Session", session)
    deploy.main()
    session.assert_not_called()
    assert [call.args[0][1] for call in run.call_args_list] == ["ci", "test", "run"]
    assert run.call_args.kwargs["env"]["VITE_API_BASE_URL"] == "/api"


@pytest.mark.parametrize("unexpected", [".env", "assets/index-abc12345.js.map", "assets/main.js"])
def test_excludes_unexpected_files(dist, unexpected):
    (dist / unexpected).write_text("not for upload")
    with pytest.raises(ValueError, match="Unexpected build file"):
        deploy.release_files(dist)


def test_publish_html_last(dist):
    s3 = Mock()
    files = deploy.release_files(dist)
    deploy.upload(s3, "web-bucket", files)
    script, index = [call.kwargs for call in s3.put_object.call_args_list]
    assert script["Key"] == "assets/index-abc12345.js"
    assert "immutable" in script["CacheControl"]
    assert index["Key"] == "index.html" and index["CacheControl"] == "no-store"
    s3.reset_mock()
    s3.put_object.side_effect = OSError("upload failed")
    with pytest.raises(OSError):
        deploy.upload(s3, "web-bucket", files)
    assert s3.put_object.call_count == 1
    assert s3.put_object.call_args.kwargs["Key"] == script["Key"]


def test_stack_creation_redeployment_and_ownership():
    cf = Mock()
    params = deploy.backend_parameters(API_URL, REGION)
    existing = {"Stacks": [{
        "Tags": [deploy.OWNER], "StackStatus": "CREATE_COMPLETE",
        "Outputs": [{"OutputKey": "WebsiteUrl", "OutputValue": SITE}],
    }]}
    name = "sdms-dev-frontend"
    missing = ClientError({"Error": {"Code": "ValidationError", "Message": "Stack does not exist"}},
                          "DescribeStacks")
    cf.describe_stacks.side_effect = [missing, existing, existing, {"Stacks": [{"Tags": []}]}]
    assert deploy.provision(cf, name, params)["WebsiteUrl"] == SITE
    assert cf.create_stack.call_args.kwargs["Tags"] == [deploy.OWNER]
    cf.get_waiter.assert_called_once_with("stack_create_complete")
    cf.update_stack.side_effect = ClientError(
        {"Error": {"Code": "ValidationError", "Message": "No updates are to be performed."}},
        "UpdateStack",
    )
    assert deploy.provision(cf, name, params)["WebsiteUrl"] == SITE
    with pytest.raises(RuntimeError, match="unrelated"):
        deploy.provision(cf, name, params)
    assert cf.update_stack.call_count == 1


def test_online_checks_use_anonymous_requests_and_reject_html_fallback(monkeypatch):
    home, js = MagicMock(), MagicMock()
    for response in (home, js):
        response.__enter__.return_value = response
        response.status = 200
    home.read.return_value = HTML
    js.headers.get_content_type.return_value = "text/javascript"
    paths = ["/api/auth/me", "/rooms/summary", "/health"]
    errors = [HTTPError(SITE + path, 401, "Unauthorized", {}, BytesIO(
        b'{"error":"Authentication required"}')) for path in paths]
    fetch = Mock(side_effect=[home, js, *errors, home, js, home])
    monkeypatch.setattr(deploy, "urlopen", fetch)
    deploy.check_site(SITE)
    assert [call.args[0] for call in fetch.call_args_list[2:]] == [SITE + path for path in paths]
    with pytest.raises(RuntimeError, match="Expected HTTP 401"):
        deploy.check_site(SITE)


def test_lab_oai_is_opt_in_and_access_denial_is_reported():
    cf = Mock()
    cf.describe_stacks.side_effect = ClientError(
        {"Error": {"Code": "ValidationError", "Message": "Stack does not exist"}}, "DescribeStacks")
    cf.get_waiter.return_value.wait.side_effect = deploy.WaiterError(
        name="StackCreateComplete", reason="ROLLBACK_COMPLETE", last_response={})
    cf.describe_stack_events.return_value = {"StackEvents": [
        {"LogicalResourceId": "SiteBucket", "ResourceType": "AWS::S3::Bucket",
         "ResourceStatus": "CREATE_FAILED", "ResourceStatusReason": "Resource creation cancelled"},
        {"LogicalResourceId": "SiteIdentity", "ResourceType": "AWS::CloudFront::CloudFrontOriginAccessIdentity",
         "ResourceStatus": "CREATE_FAILED", "ResourceStatusReason": "AccessDenied"},
    ]}
    with pytest.raises(RuntimeError, match="SiteIdentity: AccessDenied"):
        deploy.provision(cf, "sdms-dev-frontend", deploy.backend_parameters(API_URL, REGION), use_oai=True)
    options = cf.create_stack.call_args.kwargs
    assert {"ParameterKey": "OriginAccess", "ParameterValue": "OAI"} in options["Parameters"]
    assert "CanonicalUser: !GetAtt SiteIdentity.S3CanonicalUserId" in options["TemplateBody"]
    assert "BlockPublicPolicy: true" in options["TemplateBody"]


def test_redeploy_preserves_origin_and_refuses_live_switch():
    cf = Mock()
    stack = {"StackStatus": "CREATE_COMPLETE", "Tags": [deploy.OWNER]}
    cf.describe_stacks.return_value = {"Stacks": [stack]}
    with pytest.raises(RuntimeError, match="live OAC"):
        deploy.provision(cf, "sdms-dev-frontend", [], use_oai=True)
    cf.update_stack.assert_not_called()
    stack["Parameters"] = [{"ParameterKey": "OriginAccess", "ParameterValue": "OAI"}]
    deploy.provision(cf, "sdms-dev-frontend", [])
    assert cf.update_stack.call_args.kwargs["Parameters"] == stack["Parameters"]


def test_amplify_routes_cover_sam_and_keep_assets_local():
    rules = deploy.amplify_rules(API_URL + "/")
    sam = (deploy.INFRA / "template.yaml").read_text(encoding="utf-8")
    paths = re.findall(r"Path: (/\S+)", sam)
    assert len(rules) == 16 and "/api/{proxy+}" in paths
    for path in paths:
        path = path.replace("{id}", "123").replace("{proxy+}", "auth/login")
        matches = [rule for rule in rules if fnmatchcase(path, rule["source"].replace("<*>", "*"))]
        assert len(matches) == 1
        assert matches[0]["status"] == "200"
        assert matches[0]["target"] == API_URL + matches[0]["source"]
    for path in ("/", "/index.html", "/assets/index-12345678.js"):
        assert not any(fnmatchcase(path, r["source"].replace("<*>", "*")) for r in rules)


def test_amplify_verify_is_read_only_and_checks_backend(monkeypatch):
    session = Mock()
    cf, client = Mock(), Mock()
    monkeypatch.setattr(deploy.sys, "argv", ["deploy_frontend.py", "--amplify", "--verify"])
    monkeypatch.setattr(deploy.boto3, "Session", Mock(return_value=session))
    session.client.side_effect = {"cloudformation": cf, "amplify": client}.__getitem__
    cf.describe_stacks.return_value = {"Stacks": [{"Outputs": [
        {"OutputKey": "ApiUrl", "OutputValue": API_URL}]}]}
    client.get_paginator.return_value.paginate.return_value = [
        {"apps": [{"name": "sdms-dev-web", "appId": "dtest"}]}]
    app = {"appId": "dtest", "defaultDomain": "dtest.amplifyapp.com", "platform": "WEB",
           "tags": {"Project": "SDMS", "Component": "React"}, "customRules": deploy.amplify_rules(API_URL)}
    client.get_app.return_value = {"app": app}
    check, build = Mock(), Mock()
    monkeypatch.setattr(deploy, "check_site", check)
    monkeypatch.setattr(deploy, "build", build)
    deploy.main()
    check.assert_called_once_with("https://dev.dtest.amplifyapp.com")
    build.assert_not_called()
    client.create_deployment.assert_not_called()
    app["customRules"] = []
    with pytest.raises(RuntimeError, match="rewrites"):
        deploy.main()
    client.get_paginator.return_value.paginate.return_value = [{"apps": []}]
    with pytest.raises(RuntimeError, match="not found"):
        deploy.main()
    client.create_app.assert_not_called()


def test_amplify_zip_and_job_status(dist, monkeypatch):
    client = Mock()
    client.create_deployment.return_value = {"jobId": "1", "zipUploadUrl": "https://example.org/zip"}
    client.get_job.return_value = {"job": {"summary": {"status": "SUCCEED"}}}
    put = MagicMock()
    put.return_value.__enter__.return_value.status = 200
    monkeypatch.setattr(deploy, "urlopen", put)
    target = {"appId": "dtest", "branchName": "dev"}
    deploy.publish_amplify(client, target, deploy.release_files(dist))
    req = put.call_args.args[0]
    assert req.method == "PUT"
    with deploy.ZipFile(BytesIO(req.data)) as bundle:
        assert set(bundle.namelist()) == {"index.html", "assets/index-abc12345.js"}
        assert bundle.read("index.html") == HTML
    client.start_deployment.assert_called_once_with(**target, jobId="1")
    client.get_job.return_value = {"job": {"summary": {"status": "FAILED"}}}
    with pytest.raises(RuntimeError, match="FAILED"):
        deploy.publish_amplify(client, target, deploy.release_files(dist))


def test_amplify_first_deploy_creates_tagged_app_and_manual_branch():
    client = Mock()
    client.get_paginator.return_value.paginate.return_value = [{"apps": []}]
    client.create_app.side_effect = lambda **opts: {
        "app": {**opts, "appId": "dtest", "defaultDomain": "dtest.amplifyapp.com"}}
    client.exceptions.NotFoundException = type("NoBranch", (Exception,), {})
    client.get_branch.side_effect = client.exceptions.NotFoundException()
    target, url = deploy.amplify_target(client, "sdms-dev-web", "dev", API_URL, create=True)
    assert url == "https://dev.dtest.amplifyapp.com"
    assert target == {"appId": "dtest", "branchName": "dev"}
    client.create_branch.assert_called_once_with(**target, stage="DEVELOPMENT", enableAutoBuild=False)
