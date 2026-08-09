from flask import Flask, jsonify, request
from models.user import create_user, get_user_by_email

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


if __name__ == "__main__":
    app.run(debug=True)