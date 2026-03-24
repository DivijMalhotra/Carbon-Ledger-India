from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="consumer")  # consumer | admin
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Carbon & token stats
    total_carbon_kg = Column(Float, default=0.0)
    token_balance = Column(Float, default=0.0)
    tokens_earned_total = Column(Float, default=0.0)

    uploads = relationship("UploadRecord", back_populates="owner")
    listings = relationship(
        "Tradelisting",
        foreign_keys="Tradelisting.seller_id",
        back_populates="seller"
)
