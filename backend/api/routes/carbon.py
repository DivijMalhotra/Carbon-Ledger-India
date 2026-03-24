from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from core.database import get_db
from core.security import get_current_user
from models.user import User
from models.upload import UploadRecord
from schemas.schemas import CarbonAnalysisResult
from services.carbon_service import calculate_carbon

router = APIRouter()


@router.get("/analyze/{upload_id}", response_model=CarbonAnalysisResult)
def analyze_upload(
    upload_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    record = db.query(UploadRecord).filter(
        UploadRecord.id == upload_id,
        UploadRecord.owner_id == current_user.id,
    ).first()
    if not record:
        raise HTTPException(status_code=404, detail="Upload not found")

    return calculate_carbon(record.units_consumed)


@router.post("/estimate", response_model=CarbonAnalysisResult)
def estimate_carbon(
    units_consumed: float,
    current_user: User = Depends(get_current_user),
):
    if units_consumed <= 0:
        raise HTTPException(status_code=400, detail="Units must be positive")
    return calculate_carbon(units_consumed)


@router.get("/summary")
def carbon_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    records = (
        db.query(UploadRecord)
        .filter(UploadRecord.owner_id == current_user.id)
        .all()
    )
    total_kwh = sum(r.units_consumed for r in records)
    total_carbon = sum(r.carbon_kg for r in records)
    total_tokens = sum(r.tokens_earned for r in records)
    avg_kwh = total_kwh / len(records) if records else 0

    return {
        "total_uploads": len(records),
        "total_kwh_consumed": round(total_kwh, 2),
        "total_carbon_kg": round(total_carbon, 2),
        "total_tokens_earned": round(total_tokens, 4),
        "average_monthly_kwh": round(avg_kwh, 2),
        "carbon_score": _carbon_score(avg_kwh),
    }


def _carbon_score(avg_kwh: float) -> int:
    """Return a 0-100 environmental score (higher = greener)."""
    from core.config import settings
    baseline = settings.BASELINE_MONTHLY_KWH
    if avg_kwh <= 0:
        return 100
    score = max(0, min(100, int(100 * (1 - avg_kwh / (baseline * 2)))))
    return score
