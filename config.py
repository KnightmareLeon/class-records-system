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
print("CONFIG:", HOST, USER, DATABASE, PASSWORD)
