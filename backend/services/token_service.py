import logging
from sqlalchemy.orm import Session

from models.token import TokenTransaction
from models.user import User
from services.carbon_service import mock_mint_tokens, mock_transfer_tokens

logger = logging.getLogger(__name__)


def mint_tokens(db: Session, user: User, amount: float, description: str, reference_id: str = "") -> TokenTransaction:
    tx_hash = mock_mint_tokens(user.id, amount)

    tx = TokenTransaction(
        user_id=user.id,
        amount=amount,
        tx_type="mint",
        description=description,
        reference_id=reference_id,
        tx_hash=tx_hash,
    )
    db.add(tx)

    user.token_balance += amount
    user.tokens_earned_total += amount
    db.commit()
    db.refresh(tx)
    logger.info(f"Minted {amount} CT for user {user.id}")
    return tx


def transfer_tokens(
    db: Session,
    sender: User,
    receiver: User,
    amount: float,
    description: str,
    reference_id: str = "",
) -> tuple:
    if sender.token_balance < amount:
        raise ValueError("Insufficient token balance")

    tx_hash = mock_transfer_tokens(sender.id, receiver.id, amount)

    send_tx = TokenTransaction(
        user_id=sender.id,
        amount=-amount,
        tx_type="send",
        description=f"Sold to {receiver.username}: {description}",
        reference_id=reference_id,
        tx_hash=tx_hash,
    )
    recv_tx = TokenTransaction(
        user_id=receiver.id,
        amount=amount,
        tx_type="receive",
        description=f"Purchased from {sender.username}: {description}",
        reference_id=reference_id,
        tx_hash=tx_hash,
    )
    db.add(send_tx)
    db.add(recv_tx)

    sender.token_balance -= amount
    receiver.token_balance += amount
    db.commit()
    return send_tx, recv_tx


def get_wallet(db: Session, user: User) -> dict:
    txs = (
        db.query(TokenTransaction)
        .filter(TokenTransaction.user_id == user.id)
        .order_by(TokenTransaction.created_at.desc())
        .limit(50)
        .all()
    )
    return {
        "balance": user.token_balance,
        "total_earned": user.tokens_earned_total,
        "transactions": txs,
    }
