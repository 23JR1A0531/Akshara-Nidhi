from db import get_db_connection


def create_upload_link(
    project_id,
    sheet_id,
    token,
    created_by,
    expires_at=None
):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        INSERT INTO upload_links
        (
            project_id,
            sheet_id,
            token,
            created_by,
            expires_at
        )
        VALUES (%s, %s, %s, %s, %s)
    """

    cursor.execute(
        query,
        (
            project_id,
            sheet_id,
            token,
            created_by,
            expires_at
        )
    )

    connection.commit()

    link_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return link_id


def get_upload_link_by_token(token):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id,
               project_id,
               sheet_id,
               token,
               created_by,
               is_active,
               expires_at,
               created_at
        FROM upload_links
        WHERE token = %s
    """

    cursor.execute(query, (token,))
    link = cursor.fetchone()

    cursor.close()
    connection.close()

    return link


def get_active_upload_link_by_token(token):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id,
               project_id,
               sheet_id,
               token,
               created_by,
               is_active,
               expires_at,
               created_at
        FROM upload_links
        WHERE token = %s
          AND is_active = TRUE
          AND (
              expires_at IS NULL
              OR expires_at > CURRENT_TIMESTAMP
          )
    """

    cursor.execute(query, (token,))
    link = cursor.fetchone()

    cursor.close()
    connection.close()

    return link


def get_upload_links_by_project(project_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id,
               project_id,
               sheet_id,
               token,
               created_by,
               is_active,
               expires_at,
               created_at
        FROM upload_links
        WHERE project_id = %s
        ORDER BY created_at DESC
    """

    cursor.execute(query, (project_id,))
    links = cursor.fetchall()

    cursor.close()
    connection.close()

    return links


def deactivate_upload_link(link_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        UPDATE upload_links
        SET is_active = FALSE
        WHERE id = %s
    """

    cursor.execute(query, (link_id,))
    connection.commit()

    updated = cursor.rowcount > 0

    cursor.close()
    connection.close()

    return updated