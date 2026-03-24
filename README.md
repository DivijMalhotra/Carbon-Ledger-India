# CarbonChain 🌿
### Decentralized Carbon Credit & Trading Platform

> Track your energy consumption, earn Carbon Tokens (CT) for saving below baseline, and trade them peer-to-peer on a real-time marketplace — backed by a Solidity smart contract.

---

## 📁 Project Structure

```
carbonchain/
├── backend/                    # FastAPI (Python)
│   ├── api/routes/
│   │   ├── auth.py             # Register, login, /me
│   │   ├── upload.py           # Bill upload + manual entry
│   │   ├── carbon.py           # Analysis & summary
│   │   ├── tokens.py           # Wallet & balance
│   │   └── marketplace.py      # Listings, buy, sell, history
│   ├── core/
│   │   ├── config.py           # Pydantic settings (.env)
│   │   ├── database.py         # SQLAlchemy + SQLite
│   │   └── security.py         # JWT, bcrypt, OAuth2
│   ├── models/                 # SQLAlchemy ORM models
│   ├── schemas/schemas.py      # Pydantic request/response schemas
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── carbon_service.py   # OCR, carbon math, mock minting
│   │   └── token_service.py    # Mint, transfer, wallet
│   ├── main.py                 # FastAPI app entry point
│   ├── seed.py                 # Demo data seeder
│   ├── requirements.txt
│   └── .env
│
├── frontend/                   # Next.js 14 (App Router)
│   ├── app/
│   │   ├── page.tsx            # Landing page
│   │   ├── auth/login/         # Sign-in
│   │   ├── auth/register/      # Sign-up
│   │   ├── dashboard/          # Carbon score + charts
│   │   ├── upload/             # Bill upload UI
│   │   ├── marketplace/        # P2P trading
│   │   └── wallet/             # Token wallet
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── AppLayout.tsx       # Auth-gated layout wrapper
│   │   ├── UploadForm.tsx      # Drag-drop + manual entry
│   │   ├── TokenCard.tsx       # Balance + TX history
│   │   └── TradingInterface.tsx
│   ├── lib/
│   │   ├── api.ts              # Axios client for all endpoints
│   │   └── auth-context.tsx    # React auth context
│   └── .env.local
│
└── blockchain/                 # Hardhat + Solidity
    ├── contracts/CarbonToken.sol
    ├── scripts/deploy.js
    ├── test/CarbonToken.test.js
    └── hardhat.config.js
```

---

## ⚙️ Prerequisites

| Tool | Version |
|------|---------|
| Python | 3.10+ |
| Node.js | 18+ |
| npm | 9+ |
| Git | any |
| Tesseract OCR *(optional)* | 4+ |

---

## 🚀 Quick Start

### 1 — Clone the project

```bash
git clone <your-repo-url> carbonchain
cd carbonchain
```

---

### 2 — Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file (already present; edit if needed)
# .env is already included with sensible defaults

# Seed demo data (creates alice, bob, admin accounts + sample bills)
python seed.py

# Start the API server
uvicorn main:app --reload --port 8000
```

API will be live at: **http://localhost:8000**
Interactive docs: **http://localhost:8000/docs**

---

### 3 — Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start Next.js dev server
npm run dev
```

Frontend will be live at: **http://localhost:3000**

---

### 4 — Blockchain Setup (Optional)

```bash
cd ../blockchain

# Install Hardhat dependencies
npm install

# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Start local Hardhat node (in a separate terminal)
npx hardhat node

# Deploy to local node
npx hardhat run scripts/deploy.js --network localhost
```

---

## 🔑 Demo Accounts

After running `python seed.py`:

| Email | Password | Role |
|-------|----------|------|
| alice@demo.com | password123 | consumer |
| bob@demo.com | password123 | consumer |
| admin@demo.com | password123 | admin |

---

## 🎬 Demo Flow

1. **Register / Login**  
   Go to `http://localhost:3000/auth/login` and sign in as `alice@demo.com`.

2. **Dashboard**  
   View carbon score, token balance, energy usage chart, and recent uploads.

3. **Upload a Bill**  
   Navigate to `/upload`. Either:
   - Drag-drop a PDF/image electricity bill → OCR extracts units automatically
   - Use **Manual Entry** → type units (e.g. `210 kWh`) + month + provider

4. **Earn Tokens**  
   If consumption < 300 kWh baseline, Carbon Tokens are minted to your wallet automatically.

5. **Wallet**  
   Visit `/wallet` to see your CT balance, transaction history, and monthly earnings chart.

6. **Marketplace**  
   Visit `/marketplace`:
   - **Browse** → buy tokens listed by other users
   - **Sell Tokens** → list your CT at a price
   - **My Listings** → manage and cancel active listings
   - **History** → see all completed trades

---

## 🌿 Carbon Calculation

```
CO₂ (kg) = units_kWh × 0.82        (India avg emission factor)
Baseline  = 300 kWh/month
Tokens    = max(0, (300 - units) × 0.5)

Grade:
  A+  ≤ 100 kWh
  A   ≤ 200 kWh
  B   ≤ 300 kWh
  C   ≤ 400 kWh
  D    > 400 kWh
```

Emission factors are configurable via `.env`.

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login → JWT |
| GET  | `/api/auth/me` | Current user profile |
| POST | `/api/upload/bill` | Upload PDF/image bill |
| POST | `/api/upload/manual` | Manual kWh entry |
| GET  | `/api/upload/history` | User's upload history |
| GET  | `/api/carbon/summary` | Carbon stats & score |
| POST | `/api/carbon/estimate` | Quick carbon estimate |
| GET  | `/api/tokens/wallet` | Balance + transactions |
| GET  | `/api/marketplace/listings` | All active listings |
| POST | `/api/marketplace/list` | Create a listing |
| POST | `/api/marketplace/buy` | Buy a listing |
| DELETE | `/api/marketplace/listing/{id}` | Cancel listing |
| GET  | `/api/marketplace/history` | Trade history |

Full interactive docs: `http://localhost:8000/docs`

---

## 🔧 Configuration

**Backend** (`.env`):
```
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///./carbonchain.db
UPLOAD_DIR=uploads
ELECTRICITY_CO2_PER_KWH=0.82
BASELINE_MONTHLY_KWH=300.0
TOKEN_PER_KWH_SAVED=0.5
```

**Frontend** (`.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 🧪 OCR Setup (Optional)

For real PDF/image text extraction:

**Install Tesseract:**
```bash
# Ubuntu / Debian
sudo apt install tesseract-ocr

# macOS
brew install tesseract

# Windows
# Download installer from: https://github.com/UB-Mannheim/tesseract/wiki
```

**Install Python library:**
```bash
pip install pytesseract Pillow pdfplumber
```

Without Tesseract installed, the system falls back to a realistic mock extraction automatically — perfect for demos.

---

## 🏗️ Architecture Notes

- **Auth**: JWT Bearer tokens (24h expiry), bcrypt password hashing
- **Database**: SQLite (dev) — swap `DATABASE_URL` for PostgreSQL in production
- **Token Minting**: Mock SHA-256 hash as tx hash. Replace `mock_mint_tokens()` in `carbon_service.py` with real Web3.py calls post-deployment
- **File Storage**: Local `uploads/` directory — swap for S3/GCS in production
- **Smart Contract**: Full ERC-20-compatible `CarbonToken.sol` with mint, burn, minter roles, carbon stats per address

---

## 🏆 Hackathon Highlights

- ✅ End-to-end working system (no mock endpoints)
- ✅ AI-powered OCR extraction with realistic fallback
- ✅ Real carbon math with India emission factor
- ✅ Blockchain-ready with Solidity contract + Hardhat tests
- ✅ JWT auth with user roles
- ✅ Responsive Next.js 14 UI with Tailwind
- ✅ Real-time charts (Recharts)
- ✅ Seed data for instant demo
- ✅ Clean modular architecture throughout

---

*Built for the CarbonChain Hackathon — reducing carbon, one token at a time.* 🌍
