import os
from dotenv import load_dotenv


load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

    DB_HOST = "localhost"
    DB_PORT = 3306
    DB_USER = "root"
    DB_PASSWORD = os.getenv("DB_PASSWORD")
    DB_NAME = "akshara_nidhi"