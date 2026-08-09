from flask import Flask, jsonify, request
from models.user import create_user, get_user_by_email, verify_password

app = Flask(__name__)


@app.route("/")
def home():
    return jsonify({
        "message": "Akshara Nidhi Backend is running!"
    })


@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({
            "message": "Name, email and password are required"
        }), 400

    existing_user = get_user_by_email(email)

    if existing_user:
        return jsonify({
            "message": "Email already registered"
        }), 409

    user_id = create_user(name, email, password)

    return jsonify({
        "message": "User registered successfully",
        "user_id": user_id
    }), 201

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required"
        }), 400

    user = get_user_by_email(email)

    if not user:
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    if not verify_password(password, user["password_hash"]):
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    return jsonify({
        "message": "Login successful",
        "user_id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"]
    }), 200



if __name__ == "__main__":
    app.run(debug=True)