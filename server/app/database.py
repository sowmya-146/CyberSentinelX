from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv
from urllib.parse import quote_plus
from sqlalchemy import text
import os

load_dotenv()

password = quote_plus(os.getenv("DATABASE_PASSWORD"))

DATABASE_URL = (
    f"postgresql://{os.getenv('DATABASE_USER')}:"
    f"{password}@"
    f"{os.getenv('DATABASE_HOST')}:"
    f"{os.getenv('DATABASE_PORT')}/"
    f"{os.getenv('DATABASE_NAME')}"
)
print("DB HOST:", os.getenv("DATABASE_HOST"))
print("DB PORT:", os.getenv("DATABASE_PORT"))
print("DB NAME:", os.getenv("DATABASE_NAME"))
print("DB USER:", os.getenv("DATABASE_USER"))

engine = create_engine(DATABASE_URL)
with engine.connect() as conn:
    result = conn.execute(
        text("""
            SELECT
                current_database(),
                current_user,
                inet_server_addr(),
                inet_server_port(),
                current_schema()
        """)
    )
    print("FASTAPI DB:", result.fetchone())

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()