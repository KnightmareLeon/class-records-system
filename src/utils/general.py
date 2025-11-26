from flask import request
from config import SECRET_KEY
import jwt

_semester_map: dict[str, str] = {
    "1st Semester": "1",
    "2nd Semester": "2",
    "Summer Term": "3"
}

def get_current_user_id() -> int:
    """
    Get current user ID by decoding the JWT google_auth token stored in the client's browser. \n
    NOTE: This function was designed under the assumption that the current user is
    authorized properly, hence why it is getting the user ID from the JWT google_auth token.
    """

    token = request.cookies.get("auth_token")

    return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])['user_id']

def convert_semester_value(semester: str):
    return _semester_map[semester]