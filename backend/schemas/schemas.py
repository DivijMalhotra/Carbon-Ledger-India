from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ─── Auth ─────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: EmailStr
    username: str
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    email: str
    username: str
    role: str
    token_balance: float
    total_carbon_kg: float
    tokens_earned_total: float
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Upload ───────────────────────────────────────────────────────────────────

class UploadOut(BaseModel):
    id: int
    filename: str
    original_filename: str
    file_type: str
    uploaded_at: datetime
    units_consumed: float
    bill_month: str
    provider: str
    carbon_kg: float
    tokens_earned: float
    analysis_status: str
    extracted_text: str

    class Config:
        from_attributes = True


class ManualAnalysisRequest(BaseModel):
    units_consumed: float
    bill_month: Optional[str] = ""
    provider: Optional[str] = ""


# ─── Carbon ───────────────────────────────────────────────────────────────────

class CarbonAnalysisResult(BaseModel):
    units_consumed: float
    carbon_kg: float
    carbon_vs_baseline: float
    tokens_earned: float
    grade: str
    recommendation: str


# ─── Tokens ───────────────────────────────────────────────────────────────────

class TokenTxOut(BaseModel):
    id: int
    amount: float
    tx_type: str
    description: str
    created_at: datetime
    tx_hash: str

    class Config:
        from_attributes = True


class WalletOut(BaseModel):
    balance: float
    total_earned: float
    transactions: List[TokenTxOut]


# ─── Marketplace ──────────────────────────────────────────────────────────────

class ListingCreate(BaseModel):
    token_amount: float
    price_per_token: float
    description: Optional[str] = ""


class ListingOut(BaseModel):
    id: int
    seller_id: int
    seller_username: str
    token_amount: float
    price_per_token: float
    total_price: float
    status: str
    listed_at: datetime
    description: str

    class Config:
        from_attributes = True


class BuyRequest(BaseModel):
    listing_id: int


class TradeHistoryOut(BaseModel):
    id: int
    token_amount: float
    price_per_token: float
    total_price: float
    status: str
    listed_at: datetime
    sold_at: Optional[datetime]
    seller_username: str
    buyer_username: Optional[str]

    class Config:
        from_attributes = True
