import logging
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from core.database import get_db
from core.security import get_current_user
from models.user import User
from models.trade import Tradelisting
from schemas.schemas import ListingCreate, ListingOut, BuyRequest, TradeHistoryOut
from services.token_service import transfer_tokens

logger = logging.getLogger(__name__)
router = APIRouter()


def _listing_out(listing: Tradelisting, db: Session) -> dict:
    seller = db.query(User).filter(User.id == listing.seller_id).first()
    return {
        "id": listing.id,
        "seller_id": listing.seller_id,
        "seller_username": seller.username if seller else "Unknown",
        "token_amount": listing.token_amount,
        "price_per_token": listing.price_per_token,
        "total_price": listing.total_price,
        "status": listing.status,
        "listed_at": listing.listed_at,
        "description": listing.description,
    }


@router.get("/listings", response_model=List[ListingOut])
def get_listings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    listings = (
        db.query(Tradelisting)
        .filter(Tradelisting.status == "active")
        .order_by(Tradelisting.listed_at.desc())
        .all()
    )
    return [_listing_out(l, db) for l in listings]


@router.post("/list", response_model=ListingOut, status_code=201)
def create_listing(
    data: ListingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if data.token_amount <= 0:
        raise HTTPException(status_code=400, detail="Token amount must be positive")
    if data.price_per_token <= 0:
        raise HTTPException(status_code=400, detail="Price must be positive")
    if current_user.token_balance < data.token_amount:
        raise HTTPException(status_code=400, detail="Insufficient token balance")

    listing = Tradelisting(
        seller_id=current_user.id,
        token_amount=data.token_amount,
        price_per_token=data.price_per_token,
        total_price=round(data.token_amount * data.price_per_token, 4),
        description=data.description or "",
        status="active",
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)
    logger.info(f"Listing created by {current_user.username}: {data.token_amount} CT @ ${data.price_per_token}")
    return _listing_out(listing, db)


@router.post("/buy", response_model=dict)
def buy_listing(
    data: BuyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    listing = db.query(Tradelisting).filter(
        Tradelisting.id == data.listing_id,
        Tradelisting.status == "active",
    ).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found or already sold")
    if listing.seller_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot buy your own listing")

    seller = db.query(User).filter(User.id == listing.seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    try:
        send_tx, recv_tx = transfer_tokens(
            db,
            seller,
            current_user,
            listing.token_amount,
            f"Marketplace trade #{listing.id}",
            reference_id=str(listing.id),
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    listing.status = "sold"
    listing.buyer_id = current_user.id
    listing.sold_at = datetime.utcnow()
    db.commit()

    logger.info(
        f"Trade #{listing.id}: {seller.username} → {current_user.username}, "
        f"{listing.token_amount} CT @ ${listing.price_per_token}"
    )
    return {
        "message": "Purchase successful",
        "tokens_received": listing.token_amount,
        "tx_hash": recv_tx.tx_hash,
        "new_balance": current_user.token_balance,
    }


@router.delete("/listing/{listing_id}")
def cancel_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    listing = db.query(Tradelisting).filter(
        Tradelisting.id == listing_id,
        Tradelisting.seller_id == current_user.id,
        Tradelisting.status == "active",
    ).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Active listing not found")
    listing.status = "cancelled"
    db.commit()
    return {"message": "Listing cancelled"}


@router.get("/my-listings", response_model=List[ListingOut])
def my_listings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    listings = (
        db.query(Tradelisting)
        .filter(Tradelisting.seller_id == current_user.id)
        .order_by(Tradelisting.listed_at.desc())
        .all()
    )
    return [_listing_out(l, db) for l in listings]


@router.get("/history", response_model=List[dict])
def trade_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from sqlalchemy import or_
    listings = (
        db.query(Tradelisting)
        .filter(
            or_(
                Tradelisting.seller_id == current_user.id,
                Tradelisting.buyer_id == current_user.id,
            ),
            Tradelisting.status == "sold",
        )
        .order_by(Tradelisting.sold_at.desc())
        .all()
    )
    result = []
    for l in listings:
        seller = db.query(User).filter(User.id == l.seller_id).first()
        buyer = db.query(User).filter(User.id == l.buyer_id).first() if l.buyer_id else None
        result.append({
            "id": l.id,
            "token_amount": l.token_amount,
            "price_per_token": l.price_per_token,
            "total_price": l.total_price,
            "status": l.status,
            "listed_at": l.listed_at,
            "sold_at": l.sold_at,
            "seller_username": seller.username if seller else "Unknown",
            "buyer_username": buyer.username if buyer else None,
            "role": "seller" if l.seller_id == current_user.id else "buyer",
        })
    return result
