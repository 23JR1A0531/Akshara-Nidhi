from db import get_db_connection


def create_sheet(project_id, sheet_name, created_by):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        INSERT INTO sheets
        (project_id, sheet_name, created_by)
        VALUES (%s, %s, %s)
    """

    cursor.execute(
        query,
        (
            project_id,
            sheet_name,
            created_by
        )
    )

    connection.commit()

    sheet_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return sheet_id

def get_sheets_by_project(project_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id, project_id, sheet_name,
               created_by, created_at
        FROM sheets
        WHERE project_id = %s
        ORDER BY created_at DESC
    """

    cursor.execute(query, (project_id,))
    sheets = cursor.fetchall()

    cursor.close()
    connection.close()

    return sheets

def delete_sheet(sheet_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        DELETE FROM sheets
        WHERE id = %s
    """

    cursor.execute(query, (sheet_id,))
    connection.commit()

    deleted = cursor.rowcount > 0

    cursor.close()
    connection.close()

    return deleted

def get_sheet_by_id(sheet_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id, project_id, sheet_name,
               created_by, created_at
        FROM sheets
        WHERE id = %s
    """

    cursor.execute(query, (sheet_id,))
    sheet = cursor.fetchone()

    cursor.close()
    connection.close()

    return sheet

def update_sheet(sheet_id, sheet_name):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        UPDATE sheets
        SET sheet_name = %s
        WHERE id = %s
    """

    cursor.execute(query, (sheet_name, sheet_id))
    connection.commit()

    updated = cursor.rowcount > 0

    cursor.close()
    connection.close()

    return updated