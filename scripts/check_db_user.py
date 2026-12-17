import boto3
import json
from getpass import getpass

password = getpass("Nhap mat khau quan tri RDS: ")

client = boto3.client(
    "lambda",
    region_name="us-east-1"
)

response = client.invoke(
    FunctionName="sdms-db-init",
    InvocationType="RequestResponse",
    Payload=json.dumps({
        "action": "check_user",
        "password": password
    }).encode("utf-8")
)

result = json.loads(response["Payload"].read())

print(json.dumps(result, indent=4, ensure_ascii=False))