from auth import generate_token, token_required, admin_required
from flask import Flask, jsonify, request
from werkzeug.utils import secure_filename

import mysql.connector
import secrets
import os
import json

from models.user import (
    create_user,
    get_user_by_email,
    verify_password
)

from models.project import (
    create_project,
    get_projects,
    get_project_by_id,
    update_project,
    delete_project
)

from models.sheet import (
    create_sheet,
    get_sheets_by_project,
    get_sheet_by_id,
    update_sheet,
    delete_sheet
)

from models.certificate import (
    create_certificate,
    get_certificates_by_project,
    get_certificates_by_sheet,
    get_certificates_by_upload_link,
    get_certificate_by_id,
    delete_certificate,
    update_certificate_status,
    search_certificates
)

from models.upload_link import (
    create_upload_link,
    get_upload_link_by_token,
    get_active_upload_link_by_token,
    get_upload_links_by_project,
    deactivate_upload_link
)

from services.ocr_service import (
    extract_text_from_pdf,
    extract_text_from_image
)

from services.extract_service import extract_certificate_data

from services.ai_extract_service import (
    extract_requested_fields,
    extract_all_meaningful_fields
)

from services.excel_service import create_certificates_excel


app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 20 * 1024 * 1024


# ==============================
# Upload Configuration
# ==============================

UPLOAD_FOLDER = os.path.join(os.getcwd(), "uploads")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

ALLOWED_EXTENSIONS = {
    "pdf",
    "png",
    "jpg",
    "jpeg"
}


def allowed_file(filename):
    return "." in filename and \
           filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


# ==============================
# Home
# ==============================

@app.route("/")
def home():

    return jsonify({
        "message": "Akshara Nidhi Backend is running!"
    })


# ==============================
# Register
# ==============================

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Request body is required"
        }), 400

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

    user_id = create_user(
        name,
        email,
        password
    )

    return jsonify({
        "message": "User registered successfully",
        "user_id": user_id
    }), 201


# ==============================
# Login
# ==============================
@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Request body is required"
        }), 400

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

    if not verify_password(
        password,
        user["password_hash"]
    ):
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    token = generate_token(
        user["id"],
        user["role"]
    )

    return jsonify({
        "message": "Login successful",
        "token": token,
        "user_id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"]
    }), 200



# ==============================
# Create Project
# ==============================

@app.route("/api/projects", methods=["POST"])
@token_required
@admin_required
def create_project_api():

    data = request.get_json()

    project_name = data.get("project_name")
    description = data.get("description")
    created_by = request.user["user_id"]

    if not project_name:
        return jsonify({
            "message": "Project name is required"
        }), 400

    try:
        project_id = create_project(
            project_name,
            description,
            created_by
        )
    except mysql.connector.Error as e:
        if e.errno == 1062:
            return jsonify({
                "message": "Project name already exists"
            }), 409
        raise

    return jsonify({
        "message": "Project created successfully",
        "project_id": project_id
    }), 201


# ==============================
# Get Projects
# ==============================

@app.route("/api/projects", methods=["GET"])
def get_projects_api():

    projects = get_projects()

    return jsonify({
        "projects": projects
    }), 200


# ==============================
# Get Single Project
# ==============================

@app.route("/api/projects/<int:project_id>", methods=["GET"])
def get_project_api(project_id):

    project = get_project_by_id(project_id)

    if not project:
        return jsonify({
            "message": "Project not found"
        }), 404

    return jsonify(project), 200


# ==============================
# Update Project
# ==============================

@app.route("/api/projects/<int:project_id>", methods=["PUT"])
@token_required
@admin_required
def update_project_api(project_id):

    data = request.get_json()

    project_name = data.get("project_name")
    description = data.get("description")

    if not project_name:
        return jsonify({
            "message": "Project name is required"
        }), 400

    try:
        updated = update_project(
            project_id,
            project_name,
            description
        )
    except mysql.connector.Error as e:
        if e.errno == 1062:
            return jsonify({
                "message": "Project name already exists"
            }), 409
        raise

    if not updated:
        return jsonify({
            "message": "Project not found"
        }), 404

    return jsonify({
        "message": "Project updated successfully"
    }), 200


# ==============================
# Delete Project
# ==============================

@app.route("/api/projects/<int:project_id>", methods=["DELETE"])
@token_required
@admin_required
def delete_project_api(project_id):

    deleted = delete_project(project_id)

    if not deleted:
        return jsonify({
            "message": "Project not found"
        }), 404

    return jsonify({
        "message": "Project deleted successfully"
    }), 200


# ==============================
# Create Sheet
# ==============================

@app.route(
    "/api/projects/<int:project_id>/sheets",
    methods=["POST"]
)
@token_required
@admin_required
def create_sheet_api(project_id):

    data = request.get_json()

    if not data or not data.get("sheet_name"):
        return jsonify({
            "message": "Sheet name is required"
        }), 400

    sheet_name = data["sheet_name"].strip()

    if not sheet_name:
        return jsonify({
            "message": "Sheet name cannot be empty"
        }), 400

    created_by = data.get("created_by", 1)

    try:

        sheet_id = create_sheet(
            project_id,
            sheet_name,
            created_by
        )

        return jsonify({
            "message": "Sheet created successfully",
            "sheet_id": sheet_id,
            "project_id": project_id,
            "sheet_name": sheet_name
        }), 201

    except Exception as e:

        if "Duplicate entry" in str(e):
            return jsonify({
                "message": "Sheet name already exists in this project"
            }), 409

        return jsonify({
            "message": "Failed to create sheet",
            "error": str(e)
        }), 500


# ==============================
# Get Project Sheets
# ==============================

@app.route(
    "/api/projects/<int:project_id>/sheets",
    methods=["GET"]
)
def get_sheets_api(project_id):

    sheets = get_sheets_by_project(project_id)

    return jsonify({
        "project_id": project_id,
        "sheets": sheets
    }), 200


# ==============================
# Get Single Sheet
# ==============================

@app.route(
    "/api/sheets/<int:sheet_id>",
    methods=["GET"]
)
def get_sheet_api(sheet_id):

    sheet = get_sheet_by_id(sheet_id)

    if not sheet:
        return jsonify({
            "message": "Sheet not found"
        }), 404

    return jsonify(sheet), 200


# ==============================
# Update Sheet
# ==============================

@app.route(
    "/api/sheets/<int:sheet_id>",
    methods=["PUT"]
)
@token_required
@admin_required
def update_sheet_api(sheet_id):

    data = request.get_json()

    if not data or not data.get("sheet_name"):
        return jsonify({
            "message": "Sheet name is required"
        }), 400

    sheet_name = data["sheet_name"].strip()

    if not sheet_name:
        return jsonify({
            "message": "Sheet name cannot be empty"
        }), 400

    try:

        updated = update_sheet(
            sheet_id,
            sheet_name
        )

        if not updated:
            return jsonify({
                "message": "Sheet not found"
            }), 404

        return jsonify({
            "message": "Sheet updated successfully",
            "sheet_id": sheet_id,
            "sheet_name": sheet_name
        }), 200

    except Exception as e:

        if "Duplicate entry" in str(e):
            return jsonify({
                "message": "Sheet name already exists in this project"
            }), 409

        return jsonify({
            "message": "Failed to update sheet",
            "error": str(e)
        }), 500


# ==============================
# Delete Sheet
# ==============================

@app.route(
    "/api/sheets/<int:sheet_id>",
    methods=["DELETE"]
)
@token_required
@admin_required
def delete_sheet_api(sheet_id):

    deleted = delete_sheet(sheet_id)

    if not deleted:
        return jsonify({
            "message": "Sheet not found"
        }), 404

    return jsonify({
        "message": "Sheet deleted successfully",
        "sheet_id": sheet_id
    }), 200


# ==============================
# Create Upload Link
# ==============================

@app.route(
    "/api/projects/<int:project_id>/sheets/<int:sheet_id>/upload-links",
    methods=["POST"]
)
@token_required
@admin_required
def create_upload_link_api(project_id, sheet_id):

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Request body is required"
        }), 400

    created_by = data.get("created_by")
    expires_at = data.get("expires_at")

    if not created_by:
        return jsonify({
            "message": "created_by is required"
        }), 400

    try:
        created_by = int(created_by)
    except ValueError:
        return jsonify({
            "message": "created_by must be a valid integer"
        }), 400

    sheet = get_sheet_by_id(sheet_id)

    if not sheet:
        return jsonify({
            "message": "Sheet not found"
        }), 404

    if sheet["project_id"] != project_id:
        return jsonify({
            "message": "Sheet does not belong to the specified project"
        }), 400

    token = secrets.token_urlsafe(32)

    try:

        link_id = create_upload_link(
            project_id,
            sheet_id,
            token,
            created_by,
            expires_at
        )

    except Exception as e:

        return jsonify({
            "message": "Failed to create upload link",
            "error": str(e)
        }), 500

    upload_url = (
        f"{request.host_url.rstrip('/')}"
        f"/upload/{token}"
    )

    return jsonify({
        "message": "Upload link created successfully",
        "link_id": link_id,
        "project_id": project_id,
        "sheet_id": sheet_id,
        "token": token,
        "upload_url": upload_url,
        "expires_at": expires_at,
        "is_active": True
    }), 201


# ==============================
# Get Project Upload Links
# ==============================

@app.route(
    "/api/projects/<int:project_id>/upload-links",
    methods=["GET"]
)
def get_project_upload_links_api(project_id):

    links = get_upload_links_by_project(
        project_id
    )

    return jsonify({
        "project_id": project_id,
        "upload_links": links
    }), 200


# ==============================
# Get Upload Link by Token
# ==============================

@app.route(
    "/api/upload-links/<string:token>",
    methods=["GET"]
)
def get_upload_link_api(token):

    link = get_upload_link_by_token(token)

    if not link:
        return jsonify({
            "message": "Upload link not found"
        }), 404

    return jsonify(link), 200


# ==============================
# Validate Active Upload Link
# ==============================

@app.route(
    "/api/upload-links/<string:token>/validate",
    methods=["GET"]
)
def validate_upload_link_api(token):

    link = get_active_upload_link_by_token(token)

    if not link:
        return jsonify({
            "valid": False,
            "message": "Upload link is invalid, expired, or deactivated"
        }), 404

    return jsonify({
        "valid": True,
        "message": "Upload link is valid",
        "link_id": link["id"],
        "project_id": link["project_id"],
        "sheet_id": link["sheet_id"],
        "expires_at": link["expires_at"],
        "is_active": link["is_active"]
    }), 200


# ==============================
# Public Upload Link
# ==============================

@app.route(
    "/upload/<string:token>",
    methods=["GET"]
)
def public_upload_link(token):

    link = get_active_upload_link_by_token(token)

    if not link:
        return jsonify({
            "message": "This upload link is invalid, expired, or deactivated"
        }), 404

    return jsonify({
        "message": "Upload link is valid",
        "project_id": link["project_id"],
        "sheet_id": link["sheet_id"],
        "link_id": link["id"],
        "expires_at": link["expires_at"]
    }), 200


# ==============================
# Deactivate Upload Link
# ==============================

@app.route(
    "/api/upload-links/<int:link_id>",
    methods=["DELETE"]
)
@token_required
@admin_required
def deactivate_upload_link_api(link_id):

    updated = deactivate_upload_link(
        link_id
    )

    if not updated:
        return jsonify({
            "message": "Upload link not found"
        }), 404

    return jsonify({
        "message": "Upload link deactivated successfully",
        "link_id": link_id,
        "is_active": False
    }), 200


# ==============================
# Upload Certificate
# ==============================

@app.route(
    "/api/certificates/upload",
    methods=["POST"]
)
def upload_certificate():

    if "file" not in request.files:
        return jsonify({
            "message": "Certificate file is required"
        }), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({
            "message": "No file selected"
        }), 400

    if not allowed_file(file.filename):
        return jsonify({
            "message": "File type not allowed"
        }), 400

    project_id = request.form.get("project_id")
    sheet_id = request.form.get("sheet_id")
    upload_link_id = request.form.get("upload_link_id")
    upload_token = request.form.get("upload_token")
    uploaded_by = request.form.get("uploaded_by")
    certificate_type = request.form.get("certificate_type")

    # ==============================
    # Extraction Configuration
    # ==============================

    extraction_mode = request.form.get(
        "extraction_mode",
        "ai"
    ).strip().lower()

    requested_fields_raw = request.form.get(
        "requested_fields"
    )

    if extraction_mode not in {
        "ai",
        "manual"
    }:
        return jsonify({
            "message": (
                "Invalid extraction_mode. "
                "Use 'ai' or 'manual'"
            )
        }), 400

    requested_fields = []

    if requested_fields_raw:

        try:
            requested_fields = json.loads(
                requested_fields_raw
            )
        except Exception:
            return jsonify({
                "message": (
                    "requested_fields must be valid JSON"
                )
            }), 400

        if not isinstance(
            requested_fields,
            list
        ):
            return jsonify({
                "message": (
                    "requested_fields must be a JSON array"
                )
            }), 400

    if (
        extraction_mode == "manual"
        and not requested_fields
    ):
        return jsonify({
            "message": (
                "requested_fields are required "
                "for manual extraction"
            )
        }), 400

    # ==============================
    # Upload Link Validation
    # ==============================

    if upload_token:

        link = get_active_upload_link_by_token(
            upload_token
        )

        if not link:
            return jsonify({
                "message": (
                    "Upload link is invalid, "
                    "expired, or deactivated"
                )
            }), 403

        project_id = link["project_id"]
        sheet_id = link["sheet_id"]
        upload_link_id = link["id"]

    else:

        if not project_id or not sheet_id:
            return jsonify({
                "message": (
                    "project_id and sheet_id are required"
                )
            }), 400

        try:

            project_id = int(project_id)
            sheet_id = int(sheet_id)

        except ValueError:

            return jsonify({
                "message": (
                    "project_id and sheet_id "
                    "must be valid integers"
                )
            }), 400

        if upload_link_id:

            try:
                upload_link_id = int(
                    upload_link_id
                )

            except ValueError:

                return jsonify({
                    "message": (
                        "upload_link_id must be "
                        "a valid integer"
                    )
                }), 400

    # ==============================
    # Uploaded By
    # ==============================

    if not uploaded_by:
        return jsonify({
            "message": "uploaded_by is required"
        }), 400

    try:

        uploaded_by = int(
            uploaded_by
        )

    except ValueError:

        return jsonify({
            "message": (
                "uploaded_by must be a valid integer"
            )
        }), 400

    # ==============================
    # Sheet Validation
    # ==============================

    sheet = get_sheet_by_id(
        sheet_id
    )

    if not sheet:
        return jsonify({
            "message": "Sheet not found"
        }), 404

    if sheet["project_id"] != project_id:
        return jsonify({
            "message": (
                "Sheet does not belong to "
                "the specified project"
            )
        }), 400

    # ==============================
    # Save File
    # ==============================

    original_filename = secure_filename(
        file.filename
    )

    # Generate a unique stored filename so two uploads with the
    # same original filename never overwrite each other.
    name, extension = os.path.splitext(original_filename)
    stored_filename = original_filename
    counter = 1

    while os.path.exists(
        os.path.join(app.config["UPLOAD_FOLDER"], stored_filename)
    ):
        stored_filename = f"{name}_{counter}{extension}"
        counter += 1

    file_path = os.path.join(
        app.config["UPLOAD_FOLDER"],
        stored_filename
    )

    db_file_path = os.path.join(
        "uploads",
        stored_filename
    )

    file.save(file_path)

    filename = stored_filename

    # Reject empty files before OCR/PDF processing
    if os.path.getsize(file_path) == 0:
        os.remove(file_path)
        return jsonify({
            "message": "Uploaded file is empty"
        }), 400

    try:

        # ==============================
        # OCR
        # ==============================

        if filename.lower().endswith(
            ".pdf"
        ):

            extracted_text = extract_text_from_pdf(
                file_path
            )

        else:

            extracted_text = extract_text_from_image(
                file_path
            )

        if (
            not extracted_text
            or not extracted_text.strip()
        ):

            return jsonify({
                "message": (
                    "No readable text could be "
                    "extracted from the certificate"
                )
            }), 422

        # ==============================
        # Extraction
        # ==============================

        if extraction_mode == "manual":

            extracted_data = extract_requested_fields(
                extracted_text,
                requested_fields
            )

        else:

            extracted_data = extract_all_meaningful_fields(
                extracted_text
            )

        if not isinstance(
            extracted_data,
            dict
        ):

            return jsonify({
                "message": (
                    "Extraction service returned "
                    "invalid data"
                )
            }), 500

        # ==============================
        # Standard Field Mapping
        # ==============================

        def get_field(
            data,
            possible_keys
        ):

            for key in possible_keys:

                if key in data:

                    value = data[key]

                    if (
                        value is not None
                        and str(value).strip() != ""
                    ):
                        return value

            return None

        student_name = get_field(
            extracted_data,
            [
                "name",
                "Name",
                "student_name",
                "student name",
                "recipient_name",
                "recipient name",
                "participant_name",
                "participant name"
            ]
        )

        course_name = get_field(
            extracted_data,
            [
                "course",
                "Course",
                "course_name",
                "course name",
                "programme_name",
                "programme name",
                "program_name",
                "program name"
            ]
        )

        score = get_field(
            extracted_data,
            [
                "score",
                "Score",
                "percentage",
                "Percentage",
                "grade",
                "Grade",
                "marks",
                "Marks"
            ]
        )

        certificate_date = get_field(
            extracted_data,
            [
                "date",
                "Date",
                "certificate_date",
                "certificate date",
                "issue_date",
                "issue date",
                "start_date",
                "start date"
            ]
        )

        roll_number = get_field(
            extracted_data,
            [
                "roll_number",
                "roll number",
                "Roll Number",
                "roll_no",
                "Roll No",
                "registration_number",
                "registration number"
            ]
        )

        # ==============================
        # Create Certificate
        # Dynamic JSON is stored
        # directly during INSERT
        # ==============================

        certificate_id = create_certificate(
            project_id,
            sheet_id,
            upload_link_id,
            filename,
            db_file_path,
            certificate_type,
            uploaded_by,
            student_name,
            course_name,
            score,
            certificate_date,
            roll_number,
            extracted_data
        )

    except Exception as error:

        # Remove the uploaded file if certificate processing fails.
        # This prevents failed/orphaned files from remaining in uploads.
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except OSError:
                pass

        return jsonify({
            "message": "Certificate processing failed",
            "error": str(error)
        }), 500

    # ==============================
    # Response
    # ==============================

    return jsonify({
        "message": (
            "Certificate uploaded and "
            "processed successfully"
        ),
        "certificate_id": certificate_id,
        "project_id": project_id,
        "sheet_id": sheet_id,
        "upload_link_id": upload_link_id,
        "file_name": filename,
        "file_path": db_file_path,
        "extraction_mode": extraction_mode,
        "requested_fields": (
            requested_fields
            if extraction_mode == "manual"
            else None
        ),
        "extracted_data": extracted_data
    }), 201


# ==============================
# Get Project Certificates
# ==============================

@app.route(
    "/api/projects/<int:project_id>/certificates",
    methods=["GET"]
)
def get_project_certificates_api(
    project_id
):

    certificates = get_certificates_by_project(
        project_id
    )

    return jsonify({
        "project_id": project_id,
        "certificates": certificates
    }), 200


# ==============================
# Get Sheet Certificates
# ==============================

@app.route(
    "/api/sheets/<int:sheet_id>/certificates",
    methods=["GET"]
)
def get_sheet_certificates_api(
    sheet_id
):

    sheet = get_sheet_by_id(
        sheet_id
    )

    if not sheet:
        return jsonify({
            "message": "Sheet not found"
        }), 404

    certificates = get_certificates_by_sheet(
        sheet_id
    )

    return jsonify({
        "sheet_id": sheet_id,
        "project_id": sheet["project_id"],
        "certificates": certificates
    }), 200


# ==============================
# Get Upload Link Certificates
# ==============================

@app.route(
    "/api/upload-links/<int:link_id>/certificates",
    methods=["GET"]
)
def get_upload_link_certificates_api(
    link_id
):

    certificates = get_certificates_by_upload_link(
        link_id
    )

    return jsonify({
        "link_id": link_id,
        "certificates": certificates
    }), 200


# ==============================
# Get Single Certificate
# ==============================

@app.route(
    "/api/certificates/<int:certificate_id>",
    methods=["GET"]
)
def get_certificate_api(
    certificate_id
):

    certificate = get_certificate_by_id(
        certificate_id
    )

    if not certificate:
        return jsonify({
            "message": "Certificate not found"
        }), 404

    return jsonify(
        certificate
    ), 200


# ==============================
# Delete Certificate
# ==============================

@app.route(
    "/api/certificates/<int:certificate_id>",
    methods=["DELETE"]
)
@token_required
@admin_required
def delete_certificate_api(
    certificate_id
):

    deleted = delete_certificate(
        certificate_id
    )

    if not deleted:
        return jsonify({
            "message": "Certificate not found"
        }), 404

    return jsonify({
        "message": "Certificate deleted successfully"
    }), 200


# ==============================
# Update Certificate Status
# ==============================

@app.route(
    "/api/certificates/<int:certificate_id>/status",
    methods=["PUT"]
)
@token_required
@admin_required
def update_certificate_status_api(
    certificate_id
):

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Request body is required"
        }), 400

    processing_status = data.get(
        "processing_status"
    )

    processing_error = data.get(
        "processing_error"
    )

    allowed_statuses = {
        "uploaded",
        "processing",
        "processed",
        "failed"
    }

    if processing_status not in allowed_statuses:
        return jsonify({
            "message": "Invalid processing status"
        }), 400

    updated = update_certificate_status(
        certificate_id,
        processing_status,
        processing_error
    )

    if not updated:
        return jsonify({
            "message": "Certificate not found"
        }), 404

    return jsonify({
        "message": (
            "Certificate status updated successfully"
        ),
        "certificate_id": certificate_id,
        "processing_status": processing_status
    }), 200


# ==============================
# Search Certificates
# ==============================

@app.route(
    "/api/certificates/search",
    methods=["GET"]
)
def search_certificates_api():

    search_term = request.args.get(
        "q",
        ""
    ).strip()

    if not search_term:
        return jsonify({
            "message": "Search term is required"
        }), 400

    certificates = search_certificates(
        search_term
    )

    return jsonify({
        "certificates": certificates
    }), 200


# ==============================
# Export Project Certificates
# ==============================

@app.route(
    "/api/projects/<int:project_id>/certificates/export",
    methods=["GET"]
)
def export_project_certificates_api(
    project_id
):

    certificates = get_certificates_by_project(
        project_id
    )

    if not certificates:
        return jsonify({
            "message": (
                "No certificates found "
                "for this project"
            )
        }), 404

    export_folder = os.path.join(
        app.config["UPLOAD_FOLDER"],
        "exports"
    )

    os.makedirs(
        export_folder,
        exist_ok=True
    )

    output_path = os.path.join(
        export_folder,
        f"project_{project_id}_certificates.xlsx"
    )

    create_certificates_excel(
        certificates,
        output_path
    )

    return jsonify({
        "message": (
            "Certificates exported successfully"
        ),
        "file_name": (
            f"project_{project_id}_certificates.xlsx"
        ),
        "file_path": os.path.join(
            "uploads",
            "exports",
            f"project_{project_id}_certificates.xlsx"
        )
    }), 200


# ==============================
# Export Sheet Certificates
# ==============================

@app.route(
    "/api/sheets/<int:sheet_id>/certificates/export",
    methods=["GET"]
)
def export_sheet_certificates_api(
    sheet_id
):

    sheet = get_sheet_by_id(
        sheet_id
    )

    if not sheet:
        return jsonify({
            "message": "Sheet not found"
        }), 404

    certificates = get_certificates_by_sheet(
        sheet_id
    )

    if not certificates:
        return jsonify({
            "message": (
                "No certificates found "
                "for this sheet"
            )
        }), 404

    export_folder = os.path.join(
        app.config["UPLOAD_FOLDER"],
        "exports"
    )

    os.makedirs(
        export_folder,
        exist_ok=True
    )

    output_path = os.path.join(
        export_folder,
        f"sheet_{sheet_id}_certificates.xlsx"
    )

    create_certificates_excel(
        certificates,
        output_path
    )

    return jsonify({
        "message": (
            "Sheet certificates exported successfully"
        ),
        "file_name": (
            f"sheet_{sheet_id}_certificates.xlsx"
        ),
        "file_path": os.path.join(
            "uploads",
            "exports",
            f"sheet_{sheet_id}_certificates.xlsx"
        )
    }), 200


# ==============================
# Run Application
# ==============================

if __name__ == "__main__":
    app.run(debug=True)