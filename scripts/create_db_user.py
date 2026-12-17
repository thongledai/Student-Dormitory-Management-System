import boto3
import json
from getpass import getpass

admin_password = getpass(
    "Nhap mat khau quan tri RDS: "
)

app_password = getpass(
    "Tao mat khau cho dormitory_app: "
)

confirm_password = getpass(
    "Nhap lai mat khau dormitory_app: "
)

if app_password != confirm_password:
    raise SystemExit("Mat khau khong khop")

if len(app_password) < 16:
    raise SystemExit("Mat khau can it nhat 16 ky tu")

if app_password == admin_password:
    raise SystemExit("Can su dung mat khau rieng")

client = boto3.client(
    "lambda",
    region_name="us-east-1"
)

response = client.invoke(
    FunctionName="sdms-db-init",
    InvocationType="RequestResponse",
    Payload=json.dumps({
        "action": "create_user",
        "password": admin_password,
        "app_password": app_password
    }).encode("utf-8")
)

result = json.loads(response["Payload"].read())

print(json.dumps(
    result,
    indent=4,
    ensure_ascii=False
))