from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class TokenTransaction(Base):
    __tablename__ = "token_transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    amount = Column(Float, nullable=False)
    tx_type = Column(String, nullable=False)  # mint | spend | receive | send
    description = Column(String, default="")
    reference_id = Column(String, default="")  # upload id or trade id
    created_at = Column(DateTime, default=datetime.utcnow)
    tx_hash = Column(String, default="")  # mock blockchain hash

    user = relationship("User")
