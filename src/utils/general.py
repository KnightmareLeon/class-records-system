from flask import request
from config import SECRET_KEY
import jwt

def get_current_user_id() -> int:
    """
    Get current user ID by decoding the JWT google_auth token stored in the client's browser. \n
    NOTE: This function was designed under the assumption that the current user is
    authorized properly, hence why it getting the user ID from the JWT google_auth token.
    """

    token = request.cookies.get("auth_token")

    return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])['user_id']

