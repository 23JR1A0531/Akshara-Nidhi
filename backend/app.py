from flask import Flask, jsonify, request
from models.user import create_user, get_user_by_email, verify_password
from models.project import create_project, get_projects, get_project_by_id, update_project, delete_project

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

@app.route("/api/projects", methods=["POST"])
def create_project_api():
    data = request.get_json()

    project_name = data.get("project_name")
    description = data.get("description")
    created_by = data.get("created_by")

    if not project_name or not created_by:
        return jsonify({
            "message": "Project name and created_by are required"
        }), 400

    project_id = create_project(
        project_name,
        description,
        created_by
    )

    return jsonify({
        "message": "Project created successfully",
        "project_id": project_id
    }), 201

@app.route("/api/projects", methods=["GET"])
def get_projects_api():
    projects = get_projects()

    return jsonify({
        "projects": projects
    }), 200

@app.route("/api/projects/<int:project_id>", methods=["GET"])
def get_project_api(project_id):
    project = get_project_by_id(project_id)

    if not project:
        return jsonify({
            "message": "Project not found"
        }), 404

    return jsonify(project), 200

@app.route("/api/projects/<int:project_id>", methods=["PUT"])
def update_project_api(project_id):
    data = request.get_json()

    project_name = data.get("project_name")
    description = data.get("description")

    if not project_name:
        return jsonify({
            "message": "Project name is required"
        }), 400

    updated = update_project(
        project_id,
        project_name,
        description
    )

    if not updated:
        return jsonify({
            "message": "Project not found"
        }), 404

    return jsonify({
        "message": "Project updated successfully"
    }), 200

@app.route("/api/projects/<int:project_id>", methods=["DELETE"])
def delete_project_api(project_id):
    deleted = delete_project(project_id)

    if not deleted:
        return jsonify({
            "message": "Project not found"
        }), 404

    return jsonify({
        "message": "Project deleted successfully"
    }), 200

if __name__ == "__main__":
    app.run(debug=True)