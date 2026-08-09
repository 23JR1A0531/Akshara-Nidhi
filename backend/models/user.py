from werkzeug.security import generate_password_hash, check_password_hash
from db import get_db_connection


def create_user(name, email, password, role="admin"):
    password_hash = generate_password_hash(password)

    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        INSERT INTO users (name, email, password_hash, role)
        VALUES (%s, %s, %s, %s)
    """

    cursor.execute(query, (name, email, password_hash, role))
    connection.commit()

    user_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return user_id


def get_user_by_email(email):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT id, name, email, password_hash, role, created_at
        FROM users
        WHERE email = %s
    """

    cursor.execute(query, (email,))
    user = cursor.fetchone()

    cursor.close()
    connection.close()

    return user

def verify_password(password, password_hash):
    return check_password_hash(password_hash, password)