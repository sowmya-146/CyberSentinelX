from sqlalchemy import Column, Integer, String

from app.database import Base


class UserManagement(Base):
    __tablename__ = "user_management"

    id = Column(Integer, primary_key=True, index=True)

    username = Column(String, nullable=False)

    email = Column(String, nullable=False, unique=True)

    role = Column(String, nullable=False)

    department = Column(String, nullable=False)

    status = Column(String, nullable=False)