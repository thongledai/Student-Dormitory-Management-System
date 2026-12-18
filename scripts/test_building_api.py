import json
import boto3

from botocore.auth import SigV4Auth
from botocore.awsrequest import AWSRequest
from urllib.request import Request, urlopen
from urllib.error import HTTPError

REGION = "us-east-1"
STACK_NAME = "sdms-dev"

session = boto3.Session(region_name=REGION)

# Lay URL API tu CloudFormation Outputs
cloudformation = session.client("cloudformation")

stack = cloudformation.describe_stacks(
    StackName=STACK_NAME
)["Stacks"][0]

outputs = {
    item["OutputKey"]: item["OutputValue"]
    for item in stack["Outputs"]
}

API_URL = outputs["BuildingApiUrl"].rstrip("/")


def call_api(url):
    credentials = (
        session.get_credentials()
        .get_frozen_credentials()
    )

    aws_request = AWSRequest(
        method="GET",
        url=url
    )

    SigV4Auth(
        credentials,
        "execute-api",
        REGION
    ).add_auth(aws_request)

    request = Request(
        url=url,
        method="GET",
        headers=dict(aws_request.headers)
    )

    try:
        with urlopen(request, timeout=30) as response:
            status = response.status
            body = json.loads(
                response.read().decode("utf-8")
            )
            return status, body

    except HTTPError as error:
        print("HTTP Error:", error.code)
        print(error.read().decode("utf-8"))
        raise


# Test 1: Lay danh sach toa nha
print("\n===== TEST 1: GET /buildings =====")
print("URL:", API_URL)

status, buildings = call_api(API_URL)

print("HTTP Status:", status)
print(json.dumps(
    buildings,
    indent=4,
    ensure_ascii=False
))

assert status == 200
assert isinstance(buildings, list)
assert len(buildings) > 0

print("Total buildings:", len(buildings))
print("RESULT: PASS")


# Test 2: Lay chi tiet toa nha
building_id = buildings[0]["id"]

print("\n===== TEST 2: GET /buildings/{id} =====")

status, building = call_api(
    f"{API_URL}/{building_id}"
)

print("HTTP Status:", status)
print(json.dumps(
    building,
    indent=4,
    ensure_ascii=False
))

assert status == 200
assert building["id"] == building_id

print("RESULT: PASS")

print("\n===== ALL TESTS PASSED =====")