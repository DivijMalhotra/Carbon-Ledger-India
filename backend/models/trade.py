from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class Tradelisting(Base):
    __tablename__ = "trade_listings"

    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    token_amount = Column(Float, nullable=False)
    price_per_token = Column(Float, nullable=False)  # in USD
    total_price = Column(Float, nullable=False)

    status = Column(String, default="active")  # active | sold | cancelled
    listed_at = Column(DateTime, default=datetime.utcnow)
    sold_at = Column(DateTime, nullable=True)

    description = Column(String, default="")

    seller = relationship("User", foreign_keys=[seller_id], back_populates="listings")
    buyer = relationship("User", foreign_keys=[buyer_id])
