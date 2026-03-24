from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class UploadRecord(Base):
    __tablename__ = "uploads"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_type = Column(String, nullable=False)  # pdf | image
    file_path = Column(String, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # Extracted data
    extracted_text = Column(Text, default="")
    units_consumed = Column(Float, default=0.0)
    bill_month = Column(String, default="")
    provider = Column(String, default="")

    # Carbon analysis results
    carbon_kg = Column(Float, default=0.0)
    tokens_earned = Column(Float, default=0.0)
    analysis_status = Column(String, default="pending")  # pending | completed | failed

    owner = relationship("User", back_populates="uploads")
