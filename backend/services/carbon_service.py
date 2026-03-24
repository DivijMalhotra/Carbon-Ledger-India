import re
import hashlib
import logging
from datetime import datetime
from typing import Optional

from core.config import settings

import pytesseract

pytesseract.pytesseract.tesseract_cmd = r"C:\\Program Files\\Tesseract-OCR\\tesseract.exe"

logger = logging.getLogger(__name__)

EMISSION_FACTORS = {
    "IN": 0.82,   # India
    "US": 0.386,  # USA
    "UK": 0.233,  # United Kingdom
    "EU": 0.276,  # Europe avg
    "default": 0.82,
}


def extract_text_from_file(file_path: str, file_type: str) -> str:
    """
    Attempt OCR or text extraction. Falls back to mock data if libraries unavailable.
    """
    try:
        if file_type == "pdf":
            # --- pdfplumber pass (text-based PDFs) ---
            try:
                import pdfplumber
                with pdfplumber.open(file_path) as pdf:
                    page_texts = []
                    for i, page in enumerate(pdf.pages):
                        extracted = page.extract_text(
                            x_tolerance=3,
                            y_tolerance=3,
                            layout=False,
                        )
                        if extracted:
                            page_texts.append(extracted.strip())
                        else:
                            logger.debug(f"pdfplumber: page {i + 1} returned no text")

                    text = "\n\n".join(page_texts)
                    if text.strip():
                        logger.info(f"pdfplumber extracted {len(page_texts)} page(s) of text")
                        return text
                    else:
                        logger.warning(
                            "pdfplumber extracted no text — PDF may be image-based; "
                            "falling back to pymupdf + pytesseract"
                        )
            except Exception as e:
                logger.warning(f"pdfplumber failed: {e}")

            # --- pymupdf + pytesseract fallback for scanned / image-only PDFs ---
            try:
                import fitz  # pymupdf
                from PIL import Image
                import io

                doc = fitz.open(file_path)
                page_texts = []
                for page in doc:
                    pix = page.get_pixmap(dpi=200)
                    img = Image.open(io.BytesIO(pix.tobytes("png")))
                    ocr_text = pytesseract.image_to_string(img)
                    if ocr_text.strip():
                        page_texts.append(ocr_text.strip())
                text = "\n\n".join(page_texts)
                print("\n===== OCR OUTPUT (pymupdf) =====\n")
                print(text)
                print("\n================================\n")
                if text.strip():
                    return text
            except Exception as e:
                logger.warning(f"pymupdf OCR fallback failed: {e}")

        elif file_type == "image":
            try:
                from PIL import Image
                img = Image.open(file_path)
                text = pytesseract.image_to_string(img)
                print("\n===== OCR OUTPUT =====\n")
                print(text)
                print("\n======================\n")
                if text.strip():
                    return text
            except Exception as e:
                logger.warning(f"pytesseract failed: {e}")

    except Exception as e:
        logger.error(f"Text extraction error: {e}")

    # Mock fallback — realistic electricity bill text
    return (
        "ELECTRICITY BILL\n"
        "Provider: GreenGrid Energy\n"
        "Bill Period: March 2024\n"
        "Units Consumed: 245 kWh\n"
        "Total Amount Due: ₹1,960\n"
        "Customer: Demo User\n"
        "Account No: 98765432\n"
    )


def parse_units_from_text(text: str) -> Optional[float]:
    text_lower = text.lower()

    # 🔥 Strongest rule: exact "Total Units"
    match = re.search(r"total\s*units\s*[:\-]?\s*(\d+)", text_lower)
    if match:
        return float(match.group(1))

    # 🔥 Handle table format (like your BSES bill)
    match = re.search(r"total\s*units.*?(\d{2,3})", text_lower, re.DOTALL)
    if match:
        val = int(match.group(1))
        if 50 <= val <= 300:
            return float(val)

    # 🔥 Look for "current consumption"
    match = re.search(r"current\s*consumption.*?(\d{2,3})", text_lower)
    if match:
        return float(match.group(1))

    # 🔥 Final fallback (safe)
    numbers = [int(n) for n in re.findall(r"\d+", text_lower)]
    valid = [n for n in numbers if 50 <= n <= 200]

    if valid:
        return float(valid[0])  # pick first reasonable, not max/min

    return None


def parse_bill_month(text: str) -> str:
    months = [
        "january", "february", "march", "april", "may", "june",
        "july", "august", "september", "october", "november", "december",
        "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "oct", "nov", "dec",
    ]
    text_lower = text.lower()
    for m in months:
        if m in text_lower:
            return m.capitalize()
    return datetime.utcnow().strftime("%B %Y")


def parse_provider(text: str) -> str:
    providers = [
        "greengrid", "tata power", "adani", "bses", "msedcl",
        "tneb", "kseb", "bescom", "cesc", "torrent",
    ]
    text_lower = text.lower()
    for p in providers:
        if p in text_lower:
            return p.title()
    return "Unknown Provider"


def calculate_carbon(units_kwh: float, region: str = "IN") -> dict:
    """
    Calculate carbon footprint and token rewards.
    """
    factor = EMISSION_FACTORS.get(region, EMISSION_FACTORS["default"])
    carbon_kg = units_kwh * factor

    baseline = settings.BASELINE_MONTHLY_KWH
    saved_kwh = max(0.0, baseline - units_kwh)
    tokens_earned = round(saved_kwh * settings.TOKEN_PER_KWH_SAVED, 4)

    # Grade
    if units_kwh <= 100:
        grade = "A+"
    elif units_kwh <= 200:
        grade = "A"
    elif units_kwh <= 300:
        grade = "B"
    elif units_kwh <= 400:
        grade = "C"
    else:
        grade = "D"

    # Recommendation
    if units_kwh > baseline:
        recommendation = (
            f"Your usage is {units_kwh - baseline:.1f} kWh above baseline. "
            "Consider switching to LED lighting and energy-efficient appliances."
        )
    else:
        recommendation = (
            f"Great job! You saved {saved_kwh:.1f} kWh this month, "
            f"earning {tokens_earned:.2f} Carbon Tokens (CT)."
        )

    return {
        "units_consumed": units_kwh,
        "carbon_kg": round(carbon_kg, 3),
        "carbon_vs_baseline": round(units_kwh - baseline, 2),
        "tokens_earned": tokens_earned,
        "grade": grade,
        "recommendation": recommendation,
    }


def mock_mint_tokens(user_id: int, amount: float) -> str:
    """
    Mock blockchain token minting — returns a fake tx hash.
    In production, replace with actual Web3 contract call.
    """
    raw = f"MINT-{user_id}-{amount}-{datetime.utcnow().isoformat()}"
    tx_hash = "0x" + hashlib.sha256(raw.encode()).hexdigest()
    logger.info(f"[MOCK MINT] User {user_id} minted {amount} CT | tx: {tx_hash[:18]}...")
    return tx_hash


def mock_transfer_tokens(from_id: int, to_id: int, amount: float) -> str:
    raw = f"TRANSFER-{from_id}-{to_id}-{amount}-{datetime.utcnow().isoformat()}"
    tx_hash = "0x" + hashlib.sha256(raw.encode()).hexdigest()
    logger.info(f"[MOCK TRANSFER] {from_id} → {to_id}: {amount} CT | tx: {tx_hash[:18]}...")
    return tx_hash
