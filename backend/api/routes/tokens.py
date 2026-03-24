from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from core.database import get_db
from core.security import get_current_user
from models.user import User
from schemas.schemas import WalletOut
from services.token_service import get_wallet

router = APIRouter()


@router.get("/wallet", response_model=WalletOut)
def wallet(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_wallet(db, current_user)


@router.get("/balance")
def balance(current_user: User = Depends(get_current_user)):
    return {
        "balance": current_user.token_balance,
        "total_earned": current_user.tokens_earned_total,
    }
