from sqlalchemy import Column, Integer, String

from app.database import Base


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)

    asset_name = Column(String, nullable=False)

    asset_type = Column(String, nullable=False)

    owner = Column(String, nullable=False)

    department = Column(String, nullable=False)

    criticality = Column(String, nullable=False)

    ip_address = Column(String, nullable=False)

    operating_system = Column(String, nullable=False)

    status = Column(String, default="Active")