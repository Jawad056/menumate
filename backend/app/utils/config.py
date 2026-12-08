import os
from dotenv import load_dotenv

load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-change-me")
TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "720"))
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./menumate.db").strip()
# Neon/Heroku style "postgres://" ya "postgresql://" ko SQLAlchemy ke psycopg2 driver ke format mein badlo
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = "postgresql://" + DATABASE_URL[len("postgres://"):]
CLOUDINARY_URL = os.getenv("CLOUDINARY_URL", "").strip()
AUTO_SEED = os.getenv("AUTO_SEED", "false").lower() == "true"
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Admin@123")
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")]
TAX_RATE = float(os.getenv("TAX_RATE", "0.05"))
