import os
from dotenv import load_dotenv

load_dotenv()

HOST = os.getenv("HOST", "localhost")
USER = os.getenv("DB_USER", "postgres")
PASSWORD = os.getenv("PASSWORD", "trololololololol")
DATABASE = os.getenv("DATABASE", "makeyourowndb")
SECRET_KEY = os.getenv("SECRET_KEY", "keysosecretnooneknow")
DEBUG = os.getenv("FLASK_DEBUG")
CLIENT_ID = os.getenv("CLIENT_ID")
CLIENT_SECRET = os.getenv("CLIENT_SECRET", "LMAOSECRET")
MAILTRAP_API_TOKEN = os.getenv("MAIL_TRAP_API_TOKEN")
MAILTRAP_API_URL = os.getenv("MAILTRAP_URL")
MAILTRAP_VERIFIED_EMAIL = os.getenv("MAILTRAP_VERIFIED_EMAIL")
MAILTRAP_HOST = os.getenv("MAILTRAP_HOST")
MAILTRAP_USERNAME = os.getenv("MAILTRAP_USERNAME")
MAILTRAP_PASSWORD = os.getenv("MAILTRAP_PASSWORD")
MAILTRAP_PORT = os.getenv("MAILTRAP_PORT")
RESEND_API_KEY = os.getenv("RESEND_API_KEY")
EMAIL_BATCH_SIZE = os.getenv("EMAIL_BATCH_SIZE")
RESEND_FROM_EMAIL = os.getenv("RESEND_FROM_EMAIL")