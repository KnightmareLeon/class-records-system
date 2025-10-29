from flask import request, jsonify, make_response
from . import auth_bp
from ..auth.model import (
    verify_google_token,
    get_or_create_user,
    create_jwt_token,
)
from config import SECRET_KEY
import jwt

@auth_bp.route("/api/auth/google", methods=["POST"])
def google_auth():
    try:
        data = request.get_json()
        token = data.get("token")

        if not token:
            return jsonify({"error": "Missing Google token"}), 400

        idinfo = verify_google_token(token)
        email = idinfo.get("email")
        name = idinfo.get("name", "")
        picture = idinfo.get("picture", "")

        if not email or not email.endswith("@g.msuiit.edu.ph"):
            return jsonify({"error": "Only MSU-IIT student accounts are allowed"}), 403

        user_id = get_or_create_user(email, name, picture)

        jwt_token = create_jwt_token(user_id, email)

        resp = make_response(
            jsonify({
                "message": "Login successful",
                "user": {"id": user_id, "email": email, "name": name, "picture": picture},
            })
        )
        resp.set_cookie(
            "auth_token",
            jwt_token,
            httponly=True,
            samesite="Lax",
            secure=False  
        )
        return resp

    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        print("Error during login:", e)
        return jsonify({"error": "Login failed"}), 500


@auth_bp.route("/api/auth/verify", methods=["GET"])
def verify_auth():
    token = request.cookies.get("auth_token")
    if not token:
        return jsonify({"authenticated": False}), 401

    try:
        decoded = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return jsonify({"authenticated": True, "user": decoded}), 200
    except jwt.ExpiredSignatureError:
        return jsonify({"authenticated": False, "error": "Token expired"}), 401
    except jwt.InvalidTokenError:
        return jsonify({"authenticated": False, "error": "Invalid token"}), 401


@auth_bp.route("/api/auth/signout", methods=["POST"])
def signout():
    resp = make_response(jsonify({"message": "Signed out successfully"}))
    resp.set_cookie("auth_token", "", expires=0)  # delete cookie
    return resp
