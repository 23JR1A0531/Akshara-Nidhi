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