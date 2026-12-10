# VoltShare backend — Stage 1

## Local setup (Windows PowerShell)

Run these commands from the repository root:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and replace `JWT_SECRET_KEY` with a long random value. Keep the local SQLite DATABASE_URL for development.

Start the API from the backend folder:

```powershell
uvicorn main:app --reload
```

Open:
- API health: http://127.0.0.1:8000/api/health
- Swagger: http://127.0.0.1:8000/docs

## Demo accounts

| Portal | Email | Password |
|---|---|---|
| Driver | rahul.driver@voltshare.in | Driver@123 |
| Host | aarav.host@voltshare.in | Host@123 |
| Host | priya.host@voltshare.in | Host@123 |
| Admin | karan.admin@voltshare.in | Admin@123 |

The demo data is seeded only when the database has no users. Existing local database data is retained.

## Frontend

In a second PowerShell window, from the repository root:

```powershell
npm install
npm run dev
```

If the frontend is hosted somewhere other than localhost:5173, set `VITE_API_URL` to the backend base URL and add the frontend origin to backend `CORS_ORIGINS`.

## Stage 1 API scope

- Registration for driver/host and role-checked login with JWT.
- Persistent stations, host station status and station creation.
- Driver booking requests, host approve/decline, refunds and rescheduling.
- Wallet balance, transaction history, demo top-up and host withdrawal ledger.
- Host earnings, KYC submission/review, admin user suspension and dashboard metrics.

Wallet top-up and withdrawal are demonstration ledger operations only; they do not move real money or call UPI/banking services.

## Database

Local development uses SQLite at `backend/voltshare.db`. The SQLAlchemy models are in `models.py`. Production database configuration is supplied through `DATABASE_URL` in Stage 2.
