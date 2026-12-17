import ssl
import pymysql

from backend.config.settings import settings


def get_connection():
    ssl_options = {}

    if settings.DB_SSL_CA:
        ssl_context = ssl.create_default_context(
            cafile=settings.DB_SSL_CA
        )

        ssl_options["ssl"] = ssl_context

    return pymysql.connect(
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        user=settings.DB_USER,
        password=settings.DB_PASSWORD,
        database=settings.DB_NAME,
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
        connect_timeout=5,
        read_timeout=10,
        write_timeout=10,
        autocommit=False,
        **ssl_options
    )


def check_connection():
    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1 AS connected")
            result = cursor.fetchone()

            return result["connected"] == 1

    finally:
        connection.close()


if __name__ == "__main__":
    if check_connection():
        print("Database connection successful!")