from google.oauth2 import id_token
from google.auth.transport import requests as grequests
from ..database import get_connection, release_connection
from config import CLIENT_ID, SECRET_KEY
import jwt
import datetime


def verify_google_token(token: str):
    """Verify Google ID token and return decoded info."""
    try:
        return id_token.verify_oauth2_token(token, grequests.Request(), CLIENT_ID)
    except ValueError:
        raise ValueError("Invalid Google token")


def get_or_create_user(email: str, name: str, picture: str) -> int:
    """Find or create a user in the database, and return user ID."""
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
        result = cursor.fetchone()

        if result:
            user_id = result[0]
        else:
            cursor.execute(
                """
                INSERT INTO users (email, name, picture)
                VALUES (%s, %s, %s)
                RETURNING id
                """,
                (email, name, picture),
            )
            user_id = cursor.fetchone()[0]
            conn.commit()

        return user_id

    except Exception as e:
        conn.rollback()
        print("Database error in get_or_create_user:", e)
        raise e
    finally:
        cursor.close()
        release_connection(conn)


def create_jwt_token(user_id: int, email: str) -> str:
    """Create a signed JWT for the authenticated user."""
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=4),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")
