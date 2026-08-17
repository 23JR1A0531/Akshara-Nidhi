import jwt
from functools import wraps
from flask import request, jsonify
from config import Config


def generate_token(user_id, role):
    payload = {
        "user_id": user_id,
        "role": role
    }

    token = jwt.encode(
        payload,
        Config.JWT_SECRET_KEY,
        algorithm="HS256"
    )

    return token


def get_token_from_request():
    auth_header = request.headers.get("Authorization")

    if not auth_header:
        return None

    if not auth_header.startswith("Bearer "):
        return None

    return auth_header.split(" ", 1)[1]


def token_required(f):

    @wraps(f)
    def decorated(*args, **kwargs):

        token = get_token_from_request()

        if not token:
            return jsonify({
                "message": "Authentication token is required"
            }), 401

        try:

            payload = jwt.decode(
                token,
                Config.JWT_SECRET_KEY,
                algorithms=["HS256"]
            )

            request.user = payload

        except jwt.ExpiredSignatureError:

            return jsonify({
                "message": "Authentication token has expired"
            }), 401

        except jwt.InvalidTokenError:

            return jsonify({
                "message": "Invalid authentication token"
            }), 401

        return f(*args, **kwargs)

    return decorated


def admin_required(f):

    @wraps(f)
    def decorated(*args, **kwargs):

        if not hasattr(request, "user"):
            return jsonify({
                "message": "Authentication required"
            }), 401

        if request.user.get("role") != "admin":
            return jsonify({
                "message": "Admin access required"
            }), 403

        return f(*args, **kwargs)

    return decorated