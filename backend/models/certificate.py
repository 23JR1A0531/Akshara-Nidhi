from db import get_db_connection
import json


def create_certificate(
    project_id,
    sheet_id,
    upload_link_id,
    file_name,
    file_path,
    certificate_type,
    uploaded_by,
    student_name=None,
    course_name=None,
    score=None,
    certificate_date=None,
    roll_number=None,
    extracted_data=None
):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        INSERT INTO certificates
        (
            project_id,
            sheet_id,
            upload_link_id,
            file_name,
            file_path,
            certificate_type,
            uploaded_by,
            student_name,
            course_name,
            score,
            certificate_date,
            roll_number,
            extracted_data
        )
        VALUES (
            %s, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, %s,
            %s
        )
    """

    extracted_json = (
        json.dumps(extracted_data)
        if extracted_data is not None
        else None
    )

    cursor.execute(
        query,
        (
            project_id,
            sheet_id,
            upload_link_id,
            file_name,
            file_path,
            certificate_type,
            uploaded_by,
            student_name,
            course_name,
            score,
            certificate_date,
            roll_number,
            extracted_json
        )
    )

    connection.commit()

    certificate_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return certificate_id


def get_certificates_by_project(project_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id,
               project_id,
               sheet_id,
               upload_link_id,
               file_name,
               file_path,
               certificate_type,
               uploaded_by,
               uploaded_at,
               student_name,
               course_name,
               score,
               certificate_date,
               roll_number,
               extracted_data,
               processing_status,
               processing_error
        FROM certificates
        WHERE project_id = %s
        ORDER BY uploaded_at DESC
    """

    cursor.execute(query, (project_id,))
    certificates = cursor.fetchall()

    cursor.close()
    connection.close()

    for certificate in certificates:
        certificate["extracted_data"] = parse_extracted_data(
            certificate.get("extracted_data")
        )

    return certificates


def get_certificates_by_sheet(sheet_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id,
               project_id,
               sheet_id,
               upload_link_id,
               file_name,
               file_path,
               certificate_type,
               uploaded_by,
               uploaded_at,
               student_name,
               course_name,
               score,
               certificate_date,
               roll_number,
               extracted_data,
               processing_status,
               processing_error
        FROM certificates
        WHERE sheet_id = %s
        ORDER BY uploaded_at DESC
    """

    cursor.execute(query, (sheet_id,))
    certificates = cursor.fetchall()

    cursor.close()
    connection.close()

    for certificate in certificates:
        certificate["extracted_data"] = parse_extracted_data(
            certificate.get("extracted_data")
        )

    return certificates


def get_certificates_by_upload_link(upload_link_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id,
               project_id,
               sheet_id,
               upload_link_id,
               file_name,
               file_path,
               certificate_type,
               uploaded_by,
               uploaded_at,
               student_name,
               course_name,
               score,
               certificate_date,
               roll_number,
               extracted_data,
               processing_status,
               processing_error
        FROM certificates
        WHERE upload_link_id = %s
        ORDER BY uploaded_at DESC
    """

    cursor.execute(query, (upload_link_id,))
    certificates = cursor.fetchall()

    cursor.close()
    connection.close()

    for certificate in certificates:
        certificate["extracted_data"] = parse_extracted_data(
            certificate.get("extracted_data")
        )

    return certificates


def get_certificate_by_id(certificate_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id,
               project_id,
               sheet_id,
               upload_link_id,
               file_name,
               file_path,
               certificate_type,
               uploaded_by,
               uploaded_at,
               student_name,
               course_name,
               score,
               certificate_date,
               roll_number,
               extracted_data,
               processing_status,
               processing_error
        FROM certificates
        WHERE id = %s
    """

    cursor.execute(query, (certificate_id,))
    certificate = cursor.fetchone()

    cursor.close()
    connection.close()

    if certificate:
        certificate["extracted_data"] = parse_extracted_data(
            certificate.get("extracted_data")
        )

    return certificate


def delete_certificate(certificate_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        DELETE FROM certificates
        WHERE id = %s
    """

    cursor.execute(query, (certificate_id,))
    connection.commit()

    deleted = cursor.rowcount > 0

    cursor.close()
    connection.close()

    return deleted


def update_certificate_status(
    certificate_id,
    processing_status,
    processing_error=None
):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        UPDATE certificates
        SET processing_status = %s,
            processing_error = %s
        WHERE id = %s
    """

    cursor.execute(
        query,
        (
            processing_status,
            processing_error,
            certificate_id
        )
    )

    connection.commit()

    updated = cursor.rowcount > 0

    cursor.close()
    connection.close()

    return updated


def search_certificates(search_term):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id,
               project_id,
               sheet_id,
               upload_link_id,
               file_name,
               file_path,
               certificate_type,
               uploaded_by,
               uploaded_at,
               student_name,
               course_name,
               score,
               certificate_date,
               roll_number,
               extracted_data,
               processing_status,
               processing_error
        FROM certificates
        WHERE student_name LIKE %s
           OR course_name LIKE %s
           OR certificate_type LIKE %s
           OR roll_number LIKE %s
        ORDER BY uploaded_at DESC
    """

    search_pattern = "%" + search_term + "%"

    cursor.execute(
        query,
        (
            search_pattern,
            search_pattern,
            search_pattern,
            search_pattern
        )
    )

    certificates = cursor.fetchall()

    cursor.close()
    connection.close()

    for certificate in certificates:
        certificate["extracted_data"] = parse_extracted_data(
            certificate.get("extracted_data")
        )

    return certificates


def parse_extracted_data(extracted_data):
    """
    Convert MySQL JSON data into a Python dictionary.

    MySQL connector may return JSON data either as a Python
    dictionary or as a JSON string depending on configuration.
    """

    if extracted_data is None:
        return None

    if isinstance(extracted_data, dict):
        return extracted_data

    if isinstance(extracted_data, str):
        try:
            return json.loads(extracted_data)
        except json.JSONDecodeError:
            return None

    return None