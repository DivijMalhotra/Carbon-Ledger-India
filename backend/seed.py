"""
Seed script — creates demo users and sample data.
Run: python seed.py
"""
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from core.database import SessionLocal, init_db
from models.user import User
from models.upload import UploadRecord
from models.trade import Tradelisting
from core.security import hash_password
from services.token_service import mint_tokens
from datetime import datetime, timedelta
import random


def seed():
    init_db()
    db = SessionLocal()

    # ── Users ──────────────────────────────────────────────────────────────
    users_data = [
        {"email": "alice@demo.com", "username": "alice_green", "role": "consumer"},
        {"email": "bob@demo.com",   "username": "bob_eco",     "role": "consumer"},
        {"email": "admin@demo.com", "username": "admin",       "role": "admin"},
    ]
    users = []
    for u in users_data:
        existing = db.query(User).filter(User.email == u["email"]).first()
        if existing:
            users.append(existing)
            continue
        user = User(
            email=u["email"],
            username=u["username"],
            hashed_password=hash_password("password123"),
            role=u["role"],
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        users.append(user)
        print(f"  Created user: {user.email}")

    alice, bob, admin = users

    # ── Uploads & Minting ─────────────────────────────────────────────────
    monthly_data = [
        (210, "January 2024", "Tata Power"),
        (195, "February 2024", "Tata Power"),
        (230, "March 2024", "BSES"),
        (180, "April 2024", "BSES"),
        (260, "May 2024", "GreenGrid"),
    ]

    for i, (units, month, provider) in enumerate(monthly_data):
        if db.query(UploadRecord).filter(
            UploadRecord.owner_id == alice.id, UploadRecord.bill_month == month
        ).first():
            continue

        from services.carbon_service import calculate_carbon
        result = calculate_carbon(units)

        rec = UploadRecord(
            owner_id=alice.id,
            filename=f"seed_bill_{i}.pdf",
            original_filename=f"bill_{month.replace(' ', '_')}.pdf",
            file_type="pdf",
            file_path="",
            extracted_text=f"Units: {units} kWh, Month: {month}",
            units_consumed=units,
            bill_month=month,
            provider=provider,
            carbon_kg=result["carbon_kg"],
            tokens_earned=result["tokens_earned"],
            analysis_status="completed",
            uploaded_at=datetime.utcnow() - timedelta(days=30 * (5 - i)),
        )
        db.add(rec)
        alice.total_carbon_kg += result["carbon_kg"]
        db.commit()
        db.refresh(rec)

        if result["tokens_earned"] > 0:
            mint_tokens(db, alice, result["tokens_earned"], f"Bill: {month}", str(rec.id))

    # Bob gets a couple of uploads
    bob_data = [(220, "March 2024", "MSEDCL"), (190, "April 2024", "MSEDCL")]
    for i, (units, month, provider) in enumerate(bob_data):
        if db.query(UploadRecord).filter(
            UploadRecord.owner_id == bob.id, UploadRecord.bill_month == month
        ).first():
            continue
        from services.carbon_service import calculate_carbon
        result = calculate_carbon(units)
        rec = UploadRecord(
            owner_id=bob.id,
            filename=f"bob_bill_{i}.pdf",
            original_filename=f"bob_bill_{month}.pdf",
            file_type="pdf",
            file_path="",
            extracted_text=f"Units: {units} kWh",
            units_consumed=units,
            bill_month=month,
            provider=provider,
            carbon_kg=result["carbon_kg"],
            tokens_earned=result["tokens_earned"],
            analysis_status="completed",
        )
        db.add(rec)
        bob.total_carbon_kg += result["carbon_kg"]
        db.commit()
        db.refresh(rec)
        if result["tokens_earned"] > 0:
            mint_tokens(db, bob, result["tokens_earned"], f"Bill: {month}", str(rec.id))

    # ── Marketplace Listings ───────────────────────────────────────────────
    if not db.query(Tradelisting).filter(Tradelisting.seller_id == alice.id).first():
        listing = Tradelisting(
            seller_id=alice.id,
            token_amount=10.0,
            price_per_token=2.50,
            total_price=25.0,
            description="Green energy savings — March batch",
            status="active",
        )
        db.add(listing)

    if not db.query(Tradelisting).filter(Tradelisting.seller_id == bob.id).first():
        listing2 = Tradelisting(
            seller_id=bob.id,
            token_amount=5.0,
            price_per_token=3.00,
            total_price=15.0,
            description="MSEDCL efficiency credits",
            status="active",
        )
        db.add(listing2)

    db.commit()
    db.close()
    print("\n✅  Seed complete!")
    print("   alice@demo.com  / password123")
    print("   bob@demo.com    / password123")
    print("   admin@demo.com  / password123")


if __name__ == "__main__":
    seed()
