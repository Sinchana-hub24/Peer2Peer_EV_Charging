
import json
import os
from datetime import date, datetime

from dotenv import load_dotenv
from fastapi import (
    FastAPI, Depends, HTTPException,
    UploadFile, File, Form
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import text, func
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import Base, engine, get_db, SessionLocal
from models import User, Station, Booking, Transaction, KYCRequest, Review, KYCDocument

from auth import (
    hash_password, verify_password,
    create_access_token, decode_access_token
)
from schemas import (
    LoginInput, RegisterInput, AdminHostInput,
    StationInput, BookingInput, RescheduleInput,
    StatusInput, TopUpInput, WithdrawalInput,
    KYCInput, ReviewInput, ChatInput
)

from pathlib import Path
from uuid import uuid4

load_dotenv()
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg"}

MAX_UPLOAD_SIZE = 5 * 1024 * 1024  # 5 MB
ALLOWED_CONTENT_TYPES = {
    ".pdf": {"application/pdf"},
    ".png": {"image/png"},
    ".jpg": {"image/jpeg"},
    ".jpeg": {"image/jpeg"}
}

def validate_file_signature(file_bytes: bytes, extension: str) -> bool:
    if extension == ".pdf":
        return file_bytes.startswith(b"%PDF-")

    if extension == ".png":
        return file_bytes.startswith(b"\x89PNG\r\n\x1a\n")

    if extension in {".jpg", ".jpeg"}:
        return file_bytes.startswith(b"\xff\xd8\xff")

    return False
BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app = FastAPI(title="VoltShare API", version="3.0.0")
security = HTTPBearer(auto_error=False)

origins = [
    item.strip()
    for item in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if item.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# -------------------- DATABASE --------------------

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)

    # Seed only missing demo accounts. Never reset existing
    # passwords, balances, or suspended account statuses.
    with SessionLocal() as db:
        seed_demo_data(db)


def seed_demo_data(db: Session):
    demo_users = [
        {
            "name": "Rahul Verma",
            "email": "rahul.driver@voltshare.in",
            "password": "Driver@123",
            "role": "driver",
            "wallet": 450.0
        },
        {
            "name": "Aarav Sharma",
            "email": "aarav.host@voltshare.in",
            "password": "Host@123",
            "role": "host",
            "wallet": 0.0
        },
        {
            "name": "Priya Nair",
            "email": "priya.host@voltshare.in",
            "password": "Host@123",
            "role": "host",
            "wallet": 0.0
        },
        {
            "name": "Karan Mehta",
            "email": "karan.admin@voltshare.in",
            "password": "Admin@123",
            "role": "admin",
            "wallet": 0.0
        }
    ]

    for item in demo_users:
        existing = db.query(User).filter(
            User.email == item["email"]
        ).first()

        if existing is None:
            db.add(User(
                name=item["name"],
                email=item["email"],
                password_hash=hash_password(item["password"]),
                role=item["role"],
                status="active",
                wallet_balance=item["wallet"]
            ))

    db.commit()

    aarav = db.query(User).filter(
        User.email == "aarav.host@voltshare.in"
    ).first()

    
    # Automatically approve KYC for the pre-created Aarav host account
    aarav = db.query(User).filter(
        User.email == "aarav.host@voltshare.in"
    ).first()

    if aarav:
        aarav_kyc = db.query(KYCRequest).filter(
            KYCRequest.host_id == aarav.id
        ).first()

        if aarav_kyc:
            aarav_kyc.status = "approved"
        else:
            db.add(KYCRequest(
                host_id=aarav.id,
                property_type="Residential",
                document_type="Aadhaar",
                status="approved"
            ))

        db.commit()


    if db.query(Station).count() == 0:
        aarav = db.query(User).filter(
            User.email == "aarav.host@voltshare.in"
        ).first()

        priya = db.query(User).filter(
            User.email == "priya.host@voltshare.in"
        ).first()

        slots = json.dumps([
            "09:00 - 10:00",
            "11:00 - 12:00",
            "14:00 - 15:00",
            "17:00 - 18:00"
        ])

        db.add_all([
            Station(
                name="Koramangala Green Hub",
                address="80 Feet Road, Koramangala, Bengaluru",
                lat=12.9352,
                lng=77.6245,
                power="60 kW Fast DC",
                connector="CCS2 / Type 2",
                price=18.5,
                status="active",
                host_id=aarav.id,
                available_slots=slots
            ),
            Station(
                name="Indiranagar Solar Plug",
                address="100 Feet Road, Indiranagar, Bengaluru",
                lat=12.9784,
                lng=77.6408,
                power="22 kW AC Dual",
                connector="Type 2",
                price=14.0,
                status="active",
                host_id=priya.id,
                available_slots=slots
            ),
            Station(
                name="Whitefield Tech Park ChargePoint",
                address="ITPL Main Road, Whitefield, Bengaluru",
                lat=12.9850,
                lng=77.7260,
                power="120 kW Ultra-Fast",
                connector="CCS2",
                price=22.0,
                status="active",
                host_id=priya.id,
                available_slots=slots
            )
        ])

        db.commit()

def host_kyc_approved(db: Session, host_id: int) -> bool:
    latest_request = (
        db.query(KYCRequest)
        .filter(KYCRequest.host_id == host_id)
        .order_by(KYCRequest.id.desc())
        .first()
    )

    return bool(
        latest_request and latest_request.status == "approved"
    )

def host_kyc_approved(db: Session, host_id: int) -> bool:
    latest_kyc = (
        db.query(KYCRequest)
        .filter(KYCRequest.host_id == host_id)
        .order_by(KYCRequest.id.desc())
        .first()
    )

    return bool(
        latest_kyc and latest_kyc.status.lower() == "approved"
    )


# -------------------- AUTHENTICATION --------------------

def current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    if credentials is None:
        raise HTTPException(status_code=401, detail="Login required")

    try:
        payload = decode_access_token(credentials.credentials)
        user_id = int(payload["sub"])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    if user.status != "active":
        raise HTTPException(status_code=403, detail="Account suspended")

    # Block hosts whose KYC is not approved from accessing the portal.
    if user.role == "host" and not host_kyc_approved(db, user.id):
        raise HTTPException(
            status_code=403,
            detail="Your KYC is not approved. Host Portal access is locked."
        )

    return user
    


def role(*allowed_roles):
    def check(
        user=Depends(current_user),
        db: Session = Depends(get_db)
    ):
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="Permission denied"
            )

        if user.role == "host" and not host_kyc_approved(db, user.id):
            raise HTTPException(
                status_code=403,
                detail="Host portal access is locked until KYC approval."
            )

        return user

    return check



def output_user(user):
    return {
        "id": user.id,
        "db_id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "status": user.status,
        "wallet": user.wallet_balance,
        "wallet_balance": user.wallet_balance,
        "joined": user.joined
    }


def output_station(station):
    return {
        "id": f"st-{station.id}",
        "db_id": station.id,
        "name": station.name,
        "address": station.address,
        "lat": station.lat,
        "lng": station.lng,
        "power": station.power,
        "connector": station.connector,
        "price": station.price,
        "status": station.status,
        "rating": station.rating,
        "reviews": station.reviews,
        "host": station.host.name if station.host else "",
        "hostId": station.host_id,
        "availableSlots": json.loads(station.available_slots or "[]"),
        "image": station.image or ""
    }


def output_booking(booking):
    return {
        "id": f"bk-{booking.id}",
        "db_id": booking.id,
        "stationId": f"st-{booking.station_id}",
        "station_id": booking.station_id,
        "stationName": booking.station.name,
        "station_name": booking.station.name,
        "date": booking.date,
        "timeSlot": booking.time_slot,
        "time_slot": booking.time_slot,
        "status": booking.status,
        "cost": booking.cost,
        "driverName": booking.driver.name,
        "driver_name": booking.driver.name,
        "driver_id": booking.driver_id,
        "vehicle": booking.vehicle
    }


def add_transaction(db, user_id, kind, amount, description):
    db.add(Transaction(
        user_id=user_id,
        transaction_type=kind,
        amount=amount,
        description=description,
        status="completed"
    ))


def commit_or_rollback(db):
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database operation failed"
        )


# -------------------- HEALTH --------------------

@app.get("/")
def root():
    return {"application": "VoltShare API", "status": "healthy"}


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "healthy", "database": "connected"}


# -------------------- AUTH ROUTES --------------------

@app.post("/api/auth/register")
def register(data: RegisterInput, db: Session = Depends(get_db)):
    if data.role not in ["driver", "host"]:
        raise HTTPException(400, "Only drivers and hosts can register")

    email = data.email.lower()

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(409, "Email already registered")

    user = User(
        name=data.name.strip(),
        email=email,
        password_hash=hash_password(data.password),
        role=data.role,
        status="active",
        wallet_balance=0.0
    )

    db.add(user)
    db.flush()

    # Every newly registered host starts with pending KYC.
    if data.role == "host":
        db.add(KYCRequest(
            host_id=user.id,
            property_type=data.property_type or "Not provided",
            document_type=data.document_type or "Not provided",
            status="pending"
        ))

    commit_or_rollback(db)
    db.refresh(user)

    return {
        "access_token": create_access_token(user.id, user.role),
        "token_type": "bearer",
        "user": output_user(user)
    }



@app.post("/api/auth/login")
def login(data: LoginInput, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.email == data.email.lower()
    ).first()

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Incorrect email or password")

    if user.role != data.role:
        raise HTTPException(403, "Choose the correct account role")

    if user.status != "active":
        raise HTTPException(403, "Account suspended")
    if user.role == "host" and not host_kyc_approved(db, user.id):
        raise HTTPException(
            status_code=403,
            detail="Your KYC is not approved. Host Portal access is locked."
        )


    return {
        "access_token": create_access_token(user.id, user.role),
        "token_type": "bearer",
        "user": output_user(user)
    }


@app.get("/api/auth/me")
def me(user=Depends(current_user)):
    return output_user(user)


# -------------------- STATIONS --------------------

@app.get("/api/stations")
def stations(db: Session = Depends(get_db)):
    return [
        output_station(s)
        for s in db.query(Station).order_by(Station.id.desc()).all()
    ]


@app.get("/api/stations/mine")
def my_stations(
    db: Session = Depends(get_db),
    user=Depends(role("host"))
):
    return [
        output_station(s)
        for s in db.query(Station).filter(
            Station.host_id == user.id
        ).all()
    ]


@app.post("/api/stations")
def add_station(
    data: StationInput,
    db: Session = Depends(get_db),
    user=Depends(role("host"))
):
    station = Station(
        name=data.name,
        address=data.address,
        lat=data.lat,
        lng=data.lng,
        power=data.power,
        connector=data.connector,
        price=data.price,
        status="active",
        host_id=user.id,
        available_slots=json.dumps([
            "09:00 - 10:00",
            "11:00 - 12:00",
            "15:00 - 16:00"
        ]),
        image=data.image or ""
    )
    if not host_kyc_approved(db, user.id):
        raise HTTPException(
            403,
            "Your KYC must be approved before adding charging stations."
        )

    db.add(station)
    commit_or_rollback(db)
    db.refresh(station)
    return output_station(station)


@app.patch("/api/stations/{sid}/status")
def station_status(
    sid: int,
    data: StatusInput,
    db: Session = Depends(get_db),
    user=Depends(current_user)
):
    station = db.query(Station).filter(Station.id == sid).first()

    if not station:
        raise HTTPException(404, "Station not found")

    if user.role == "host" and station.host_id != user.id:
        raise HTTPException(403, "Not your station")

    if user.role not in ["host", "admin"]:
        raise HTTPException(403, "Permission denied")

    if data.status not in ["active", "offline"]:
        raise HTTPException(400, "Invalid station status")

    station.status = data.status
    commit_or_rollback(db)
    db.refresh(station)
    return output_station(station)


# -------------------- BOOKINGS --------------------

ACTIVE_BOOKING_STATUSES = [
    "Pending Host Approval",
    "Approved",
    "Confirmed"
]


@app.get("/api/bookings/mine")
def my_bookings(
    db: Session = Depends(get_db),
    user=Depends(current_user)
):
    query = db.query(Booking)

    if user.role == "driver":
        query = query.filter(Booking.driver_id == user.id)
    elif user.role == "host":
        query = query.join(Station).filter(Station.host_id == user.id)

    return [
        output_booking(b)
        for b in query.order_by(Booking.id.desc()).all()
    ]


@app.post("/api/bookings")
def add_booking(
    data: BookingInput,
    db: Session = Depends(get_db),
    user=Depends(role("driver"))
):
    station = db.query(Station).filter(
        Station.id == data.station_id,
        Station.status == "active"
    ).first()

    if not station:
        raise HTTPException(404, "Station unavailable")

    try:
        selected_date = date.fromisoformat(data.date)
    except ValueError:
        raise HTTPException(400, "Invalid booking date")

    if selected_date < date.today():
        raise HTTPException(400, "Date is in the past")

    slots = json.loads(station.available_slots or "[]")

    if data.time_slot not in slots:
        raise HTTPException(400, "Invalid time slot")

    conflict = db.query(Booking).filter(
        Booking.station_id == station.id,
        Booking.date == data.date,
        Booking.time_slot == data.time_slot,
        Booking.status.in_(ACTIVE_BOOKING_STATUSES)
    ).first()
    if station.host.status != "active":
        raise HTTPException(403, "This host account is suspended")

    if not host_kyc_approved(db, station.host_id):
        raise HTTPException(
            403,
            "This charging station is awaiting host KYC approval."
        )

    if conflict:
        raise HTTPException(409, "Slot already booked")

    if user.wallet_balance < station.price:
        raise HTTPException(400, "Insufficient wallet balance")

    user.wallet_balance -= station.price

    booking = Booking(
        station_id=station.id,
        driver_id=user.id,
        date=data.date,
        time_slot=data.time_slot,
        status="Pending Host Approval",
        cost=station.price,
        vehicle=data.vehicle
    )

    db.add(booking)
    db.flush()

    add_transaction(
        db, user.id, "booking", -station.price,
        f"Booking at {station.name}"
    )

    commit_or_rollback(db)
    db.refresh(booking)
    return output_booking(booking)


@app.patch("/api/bookings/{bid}/status")
def booking_status(
    bid: int,
    data: StatusInput,
    db: Session = Depends(get_db),
    user=Depends(current_user)
):
    booking = db.query(Booking).filter(Booking.id == bid).first()

    if not booking:
        raise HTTPException(404, "Booking not found")

    if booking.status != "Pending Host Approval":
        raise HTTPException(409, "Booking has already been processed")

    status = data.status

    if user.role == "host":
        if booking.station.host_id != user.id:
            raise HTTPException(403, "Not your booking")
        if status not in ["Approved", "Declined"]:
            raise HTTPException(400, "Invalid host action")
        if booking.station.host_id != user.id:
            raise HTTPException(403, "Not your booking")

        if not host_kyc_approved(db, user.id):
            raise HTTPException(
                403,
                "Your KYC must be approved by the admin before accepting bookings."
            )

        if status not in ["Approved", "Declined"]:
            raise HTTPException(400, "Invalid host action")

    elif user.role == "driver":
        if booking.driver_id != user.id or status != "Cancelled":
            raise HTTPException(403, "Not allowed")

    elif user.role == "admin":
        if status not in ["Approved", "Declined"]:
            raise HTTPException(400, "Invalid admin action")

    else:
        raise HTTPException(403, "Not allowed")

    if status == "Approved":
        host = booking.station.host
        host.wallet_balance += booking.cost

        add_transaction(
            db, host.id, "earning", booking.cost,
            f"Booking #{booking.id} earnings"
        )

    elif status in ["Declined", "Cancelled"]:
        driver = booking.driver
        driver.wallet_balance += booking.cost

        add_transaction(
            db, driver.id, "refund", booking.cost,
            f"Booking #{booking.id} refund"
        )

    booking.status = status

    commit_or_rollback(db)
    db.refresh(booking)
    return output_booking(booking)


@app.patch("/api/bookings/{bid}/reschedule")
def reschedule_booking(
    bid: int,
    data: RescheduleInput,
    db: Session = Depends(get_db),
    user=Depends(role("driver"))
):
    booking = db.query(Booking).filter(
        Booking.id == bid,
        Booking.driver_id == user.id
    ).first()

    if not booking:
        raise HTTPException(404, "Booking not found")

    # Reschedule only pending bookings. This prevents a host
    # from receiving the same earning twice after approval.
    if booking.status != "Pending Host Approval":
        raise HTTPException(
            409,
            "Only pending bookings can be rescheduled"
        )

    try:
        selected_date = date.fromisoformat(data.date)
    except ValueError:
        raise HTTPException(400, "Invalid date")

    if selected_date < date.today():
        raise HTTPException(400, "Choose a future date")

    slots = json.loads(booking.station.available_slots or "[]")

    if data.time_slot not in slots:
        raise HTTPException(400, "Invalid time slot")

    conflict = db.query(Booking).filter(
        Booking.id != bid,
        Booking.station_id == booking.station_id,
        Booking.date == data.date,
        Booking.time_slot == data.time_slot,
        Booking.status.in_(ACTIVE_BOOKING_STATUSES)
    ).first()

    if conflict:
        raise HTTPException(409, "Slot already booked")

    booking.date = data.date
    booking.time_slot = data.time_slot

    commit_or_rollback(db)
    db.refresh(booking)
    return output_booking(booking)


# -------------------- WALLET --------------------

@app.get("/api/wallet")
def wallet(
    db: Session = Depends(get_db),
    user=Depends(current_user)
):
    rows = db.query(Transaction).filter(
        Transaction.user_id == user.id
    ).order_by(Transaction.id.desc()).all()

    return {
        "balance": user.wallet_balance,
        "transactions": [
            {
                "id": t.id,
                "type": t.transaction_type,
                "amount": t.amount,
                "description": t.description,
                "status": t.status,
                "date": t.created_at.isoformat() if t.created_at else ""
            }
            for t in rows
        ]
    }


@app.post("/api/wallet/topup")
def topup(
    data: TopUpInput,
    db: Session = Depends(get_db),
    user=Depends(role("driver"))
):
    user.wallet_balance += data.amount

    add_transaction(
        db, user.id, "topup", data.amount,
        "Demo wallet top-up"
    )

    commit_or_rollback(db)
    return {"balance": user.wallet_balance}


@app.post("/api/wallet/withdraw")
def withdraw(
    data: WithdrawalInput,
    db: Session = Depends(get_db),
    user=Depends(role("host"))
):
    if data.amount > user.wallet_balance:
        raise HTTPException(400, "Insufficient balance")

    user.wallet_balance -= data.amount

    add_transaction(
        db, user.id, "withdrawal", -data.amount,
        "Demo withdrawal - no real UPI transfer"
    )

    commit_or_rollback(db)
    return {"balance": user.wallet_balance}


@app.get("/api/host/earnings")
def earnings(
    db: Session = Depends(get_db),
    user=Depends(role("host"))
):
    approved = db.query(Booking).join(Station).filter(
        Station.host_id == user.id,
        Booking.status.in_(["Approved", "Confirmed"])
    ).all()

    return {
        "balance": user.wallet_balance,
        "total_bookings": len(approved),
        "total_earnings": sum(b.cost for b in approved)
    }


# -------------------- KYC --------------------

@app.get("/api/kyc")
def kyc_list(
    db: Session = Depends(get_db),
    user=Depends(current_user)
):
    query = db.query(KYCRequest)

    if user.role == "host":
        query = query.filter(KYCRequest.host_id == user.id)
    elif user.role != "admin":
        raise HTTPException(403, "Not allowed")

    result = []

    for item in query.order_by(KYCRequest.id.desc()).all():
        host = db.query(User).filter(
            User.id == item.host_id
        ).first()

        result.append({
            "id": f"kyc-{item.id}",
            "db_id": item.id,
            "hostName": host.name if host else "",
            "email": host.email if host else "",
            "propertyType": item.property_type,
            "documentType": item.document_type,
            "date": item.submitted_at.date().isoformat(),
            "status": item.status
        })

    return result


@app.post("/api/kyc")
def kyc_submit(
    data: KYCInput,
    db: Session = Depends(get_db),
    user=Depends(current_user)
):
    if user.role != "host":
        raise HTTPException(
            status_code=403,
            detail="Only hosts can submit KYC requests."
        )

    item = db.query(KYCRequest).filter(
        KYCRequest.host_id == user.id
    ).order_by(KYCRequest.id.desc()).first()

    if item:
        if item.status == "approved":
            raise HTTPException(
                status_code=400,
                detail="Your KYC is already approved."
            )

        item.property_type = data.property_type
        item.document_type = data.document_type
        item.status = "pending"

    else:
        item = KYCRequest(
            host_id=user.id,
            property_type=data.property_type,
            document_type=data.document_type,
            status="pending"
        )
        db.add(item)

    commit_or_rollback(db)
    db.refresh(item)

    return {
        "id": f"kyc-{item.id}",
        "db_id": item.id,
        "status": item.status
    }

@app.post("/api/kyc/{kyc_id}/documents")
async def upload_kyc_document(
    kyc_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user=Depends(current_user)
):
    if user.role != "host":
        raise HTTPException(
            status_code=403,
            detail="Only hosts can upload KYC documents."
        )

    # Find this host's pending KYC request
    kyc = db.query(KYCRequest).filter(
        KYCRequest.id == kyc_id,
        KYCRequest.host_id == user.id,
        KYCRequest.status == "pending"
    ).first()

    if not kyc:
        raise HTTPException(
            status_code=404,
            detail="Pending KYC request not found."
        )

    # Validate file extension
    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format."
        )

    # Validate MIME type
    if file.content_type not in ALLOWED_CONTENT_TYPES[extension]:
        raise HTTPException(
            status_code=400,
            detail="Invalid file content type."
        )

    # Read and check file size
    file_bytes = await file.read(MAX_UPLOAD_SIZE + 1)

    if len(file_bytes) > MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File exceeds the 5 MB limit."
        )

    # Validate actual file signature
    if not validate_file_signature(file_bytes, extension):
        raise HTTPException(
            status_code=400,
            detail="File content does not match its extension."
        )

    # Generate a safe, unique filename
    saved_filename = f"{uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / saved_filename

    file_path.write_bytes(file_bytes)

    # Create document database record
    document = KYCDocument(
        kyc_request_id=kyc.id,
        original_filename=Path(file.filename).name,
        storage_path=str(file_path),
        content_type=file.content_type,
        processing_status="pending"
    )

    try:
        db.add(document)
        commit_or_rollback(db)
        db.refresh(document)

    except Exception:
        file_path.unlink(missing_ok=True)
        raise

    return {
        "message": "Document uploaded successfully.",
        "document_id": document.id,
        "filename": document.original_filename,
        "processing_status": document.processing_status
    }

@app.patch("/api/kyc/{kid}")
def kyc_review(
    kid: int,
    data: StatusInput,
    db: Session = Depends(get_db),
    user=Depends(role("admin"))
):
    if data.status not in ["approved", "rejected"]:
        raise HTTPException(400, "Invalid KYC status")

    item = db.query(KYCRequest).filter(
        KYCRequest.id == kid
    ).first()

    if not item:
        raise HTTPException(404, "KYC not found")

    if item.status != "pending":
        raise HTTPException(409, "KYC request already reviewed")

    item.status = data.status
    commit_or_rollback(db)

    return {"status": item.status}


# -------------------- ADMIN --------------------

@app.get("/api/admin/users")
def admin_users(
    db: Session = Depends(get_db),
    user=Depends(role("admin"))
):
    return [output_user(x) for x in db.query(User).all()]

@app.post("/api/admin/hosts")
def admin_create_host(
    data: AdminHostInput,
    db: Session = Depends(get_db),
    admin=Depends(role("admin"))
):
    email = data.email.lower()

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(409, "Email already registered")

    host = User(
        name=data.name.strip(),
        email=email,
        password_hash=hash_password(data.password),
        role="host",
        status="active",
        wallet_balance=0.0
    )

    db.add(host)
    db.flush()

    db.add(KYCRequest(
        host_id=host.id,
        property_type=data.property_type,
        document_type=data.document_type,
        status="pending"
    ))

    commit_or_rollback(db)
    db.refresh(host)

    return {
        "message": "Host account created. KYC approval is pending.",
        "user": output_user(host)
    }


@app.patch("/api/admin/users/{uid}/status")
def user_status(
    uid: int,
    data: StatusInput,
    db: Session = Depends(get_db),
    user=Depends(role("admin"))
):
    target = db.query(User).filter(User.id == uid).first()

    if not target or target.role == "admin":
        raise HTTPException(404, "User not found or protected")

    if data.status not in ["active", "suspended"]:
        raise HTTPException(400, "Invalid status")

    target.status = data.status
    commit_or_rollback(db)
    return output_user(target)


@app.get("/api/admin/stations")
def admin_stations(
    db: Session = Depends(get_db),
    user=Depends(role("admin"))
):
    return [output_station(s) for s in db.query(Station).all()]


@app.get("/api/admin/bookings")
def admin_bookings(
    db: Session = Depends(get_db),
    user=Depends(role("admin"))
):
    rows = db.query(Booking).order_by(
        Booking.created_at.desc()
    ).all()

    return [output_booking(b) for b in rows]


@app.get("/api/admin/dashboard")
def admin_dashboard(
    db: Session = Depends(get_db),
    user=Depends(role("admin"))
):
    return {
        "users": db.query(User).count(),
        "drivers": db.query(User).filter(User.role == "driver").count(),
        "hosts": db.query(User).filter(User.role == "host").count(),
        "stations": db.query(Station).count(),
        "bookings": db.query(Booking).count(),
        "pending_kyc": db.query(KYCRequest).filter(
            KYCRequest.status == "pending"
        ).count(),
        "reviews": db.query(Review).count()
    }


# -------------------- REVIEWS --------------------

@app.get("/api/reviews/mine")
def my_reviews(
    db: Session = Depends(get_db),
    user=Depends(role("driver"))
):
    rows = db.query(Review).filter(
        Review.driver_id == user.id
    ).order_by(Review.id.desc()).all()

    return [
        {
            "id": r.id,
            "booking_id": r.booking_id,
            "station_id": r.station_id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat()
        }
        for r in rows
    ]


@app.get("/api/stations/{sid}/reviews")
def station_reviews(
    sid: int,
    db: Session = Depends(get_db)
):
    rows = db.query(Review).filter(
        Review.station_id == sid
    ).order_by(Review.id.desc()).all()

    return [
        {
            "id": r.id,
            "driver_name": r.driver.name,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat()
        }
        for r in rows
    ]


@app.post("/api/bookings/{bid}/reviews")
def create_review(
    bid: int,
    data: ReviewInput,
    db: Session = Depends(get_db),
    user=Depends(role("driver"))
):
    booking = db.query(Booking).filter(
        Booking.id == bid,
        Booking.driver_id == user.id
    ).first()

    if not booking:
        raise HTTPException(404, "Booking not found")

    if booking.status not in ["Approved", "Confirmed"]:
        raise HTTPException(
            400,
            "Only approved bookings can be reviewed"
        )

    if booking.review:
        raise HTTPException(409, "You already reviewed this booking")

    review = Review(
        booking_id=booking.id,
        station_id=booking.station_id,
        driver_id=user.id,
        rating=data.rating,
        comment=data.comment.strip()
    )

    db.add(review)

    station = booking.station
    old_count = station.reviews or 0
    old_rating = station.rating or 0.0
    station.rating = (
        (old_rating * old_count + data.rating) / (old_count + 1)
    )
    station.reviews = old_count + 1

    try:
        db.commit()
        db.refresh(review)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "You already reviewed this booking")
    except Exception:
        db.rollback()
        raise HTTPException(500, "Could not save review")

    return {
        "id": review.id,
        "booking_id": review.booking_id,
        "station_id": review.station_id,
        "rating": review.rating,
        "comment": review.comment
    }



# -------------------- AI CHATBOT --------------------

@app.post("/api/chat")
def voltbot(
    data: ChatInput,
    user=Depends(current_user),
    db: Session = Depends(get_db)
):
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="VoltBot is not configured. Add GEMINI_API_KEY to backend/.env."
        )

    try:
        from google import genai
        from google.genai import types

        # Get real charging station information from the database.
        stations = (
            db.query(Station)
            .filter(Station.status == "active")
            .limit(30)
            .all()
        )

        if stations:
            station_context = "\n".join(
                [
                    f"""
                    Station: {station.name}
                    Address: {station.address}
                    Charging power: {station.power}
                    Connector: {station.connector}
                    Price: Rs. {station.price} per kWh
                    Rating: {station.rating}/5
                    Reviews: {station.reviews}
                    """
                    for station in stations
                ]
            )
        else:
            station_context = "No active charging stations are currently listed."

        client = genai.Client(api_key=api_key)

        system_prompt = f"""
You are VoltBot, the official AI assistant for VoltShare.

VoltShare is a peer-to-peer EV charging platform based in Bengaluru, India.

CURRENT USER ROLE:
{user.role}

LIVE CHARGING STATION DATA FROM THE VOLTSHARE DATABASE:
{station_context}

YOUR RESPONSIBILITIES:

1. Help drivers find and compare charging stations.
2. Explain charging connectors and charging power.
3. Explain how to book and reschedule charging slots.
4. Explain wallet balances and booking payments.
5. Help hosts understand station management and earnings.
6. Explain host KYC verification.
7. Guide administrators through platform features.
8. Answer general EV charging questions.

IMPORTANT RULES:

- Use the supplied station data when answering station questions.
- Never invent station names, prices, ratings or addresses.
- If a station is not in the supplied data, say that you cannot find it.
- You may compare stations using their actual ratings and prices.
- You can give general guidance about approximate travel distances,
  but do not pretend to have live maps, GPS or traffic information.
- Never claim that you have created a booking or changed a wallet.
- Never approve KYC or change account information.
- Never ask for passwords, API keys or payment credentials.
- Never reveal another user's private information.
- If you do not know an answer, say so honestly.

Keep answers friendly, useful and concise.
Use simple language suitable for new EV users.
"""

        response = client.models.generate_content(
            model=os.getenv(
                "GEMINI_MODEL",
                "gemini-3.5-flash-lite"
            ),
            contents=data.message,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.4,
                max_output_tokens=700
            )
        )

        reply = response.text

        if not reply:
            raise RuntimeError("Gemini returned an empty response.")

        return {
            "reply": reply,
            "model": os.getenv(
                "GEMINI_MODEL",
                "gemini-3.5-flash-lite"
            )
        }

    except HTTPException:
        raise

    except Exception as error:
        print("VOLTBOT ERROR:", repr(error))

        raise HTTPException(
            status_code=503,
            detail="VoltBot could not generate a response. Check the backend terminal."
        )
