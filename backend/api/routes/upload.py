import os
import uuid
import logging
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from typing import List

from core.database import get_db
from core.security import get_current_user
from core.config import settings
from models.user import User
from models.upload import UploadRecord
from schemas.schemas import UploadOut, ManualAnalysisRequest
from services.carbon_service import (
    extract_text_from_file,
    parse_units_from_text,
    parse_bill_month,
    parse_provider,
    calculate_carbon,
)
from services.token_service import mint_tokens

logger = logging.getLogger(__name__)
router = APIRouter()

ALLOWED_TYPES = {"application/pdf", "image/jpeg", "image/png", "image/jpg"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/bill", response_model=UploadOut)
async def upload_bill(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only PDF, JPG, PNG files are allowed")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else "bin"
    unique_name = f"{uuid.uuid4().hex}.{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_name)

    with open(file_path, "wb") as f:
        f.write(content)

    file_type = "pdf" if file.content_type == "application/pdf" else "image"

    # Extract text
    extracted_text = extract_text_from_file(file_path, file_type)
    units = parse_units_from_text(extracted_text) or 245.0
    bill_month = parse_bill_month(extracted_text)
    provider = parse_provider(extracted_text)

    # Carbon analysis
    result = calculate_carbon(units)

    record = UploadRecord(
        owner_id=current_user.id,
        filename=unique_name,
        original_filename=file.filename,
        file_type=file_type,
        file_path=file_path,
        extracted_text=extracted_text,
        units_consumed=units,
        bill_month=bill_month,
        provider=provider,
        carbon_kg=result["carbon_kg"],
        tokens_earned=result["tokens_earned"],
        analysis_status="completed",
    )
    db.add(record)
    current_user.total_carbon_kg += result["carbon_kg"]
    db.commit()
    db.refresh(record)

    # Mint tokens if earned
    if result["tokens_earned"] > 0:
        mint_tokens(
            db,
            current_user,
            result["tokens_earned"],
            f"Bill upload reward: {bill_month}",
            reference_id=str(record.id),
        )

    logger.info(
        f"Bill uploaded by {current_user.username}: {units} kWh → "
        f"{result['carbon_kg']} kg CO2, {result['tokens_earned']} CT"
    )
    return record


@router.post("/manual", response_model=UploadOut)
def manual_entry(
    data: ManualAnalysisRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = calculate_carbon(data.units_consumed)

    record = UploadRecord(
        owner_id=current_user.id,
        filename="manual_entry",
        original_filename="Manual Entry",
        file_type="manual",
        file_path="",
        extracted_text=f"Manual: {data.units_consumed} kWh",
        units_consumed=data.units_consumed,
        bill_month=data.bill_month or "",
        provider=data.provider or "",
        carbon_kg=result["carbon_kg"],
        tokens_earned=result["tokens_earned"],
        analysis_status="completed",
    )
    db.add(record)
    current_user.total_carbon_kg += result["carbon_kg"]
    db.commit()
    db.refresh(record)

    if result["tokens_earned"] > 0:
        mint_tokens(
            db,
            current_user,
            result["tokens_earned"],
            f"Manual entry reward: {data.bill_month}",
            reference_id=str(record.id),
        )

    return record


@router.get("/history", response_model=List[UploadOut])
def upload_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    records = (
        db.query(UploadRecord)
        .filter(UploadRecord.owner_id == current_user.id)
        .order_by(UploadRecord.uploaded_at.desc())
        .all()
    )
    return records
