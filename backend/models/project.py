from db import get_db_connection


def create_project(project_name, description, created_by):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        INSERT INTO projects (project_name, description, created_by)
        VALUES (%s, %s, %s)
    """

    cursor.execute(query, (project_name, description, created_by))
    connection.commit()

    project_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return project_id

def get_projects():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id, project_name, description, created_by, created_at
        FROM projects
        ORDER BY created_at DESC
    """

    cursor.execute(query)
    projects = cursor.fetchall()

    cursor.close()
    connection.close()

    return projects

def get_project_by_id(project_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id, project_name, description, created_by, created_at
        FROM projects
        WHERE id = %s
    """

    cursor.execute(query, (project_id,))
    project = cursor.fetchone()

    cursor.close()
    connection.close()

    return project

def update_project(project_id, project_name, description):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        UPDATE projects
        SET project_name = %s, description = %s
        WHERE id = %s
    """

    cursor.execute(query, (project_name, description, project_id))
    connection.commit()

    updated = cursor.rowcount > 0

    cursor.close()
    connection.close()

    return updated

def delete_project(project_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        DELETE FROM projects
        WHERE id = %s
    """

    cursor.execute(query, (project_id,))
    connection.commit()

    deleted = cursor.rowcount > 0

    cursor.close()
    connection.close()

    return deleted