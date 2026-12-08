
import json
from datetime import date

import jwt
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import User, Station, Booking, Transaction, KYCRequest
from schemas import (
    LoginInput, RegisterInput, StationInput, BookingInput,
    TopUpInput, WithdrawalInput, KYCInput
)
from auth import (
    hash_password, verify_password,
    create_access_token, decode_access_token
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="VoltShare API",
    description="Peer-to-Peer EV Charging Platform Backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


def user_output(user):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "status": user.status,
        "wallet": user.wallet_balance,
        "joined": user.joined
    }


def station_output(station):
    try:
        slots = json.loads(station.available_slots or "[]")
    except json.JSONDecodeError:
        slots = []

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
        "availableSlots": slots,
        "image": station.image or ""
    }


def booking_output(booking):
    return {
        "id": f"bk-{booking.id}",
        "db_id": booking.id,
        "stationId": f"st-{booking.station_id}",
        "stationName": booking.station.name,
        "date": booking.date,
        "timeSlot": booking.time_slot,
        "status": booking.status,
        "cost": booking.cost,
        "driverName": booking.driver.name,
        "driverId": booking.driver_id,
        "vehicle": booking.vehicle
    }


def get_current_user(
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Login required")

    token = authorization.split(" ", 1)[1]

    try:
        payload = decode_access_token(token)
        user_id = int(payload["sub"])
    except (jwt.InvalidTokenError, ValueError, KeyError):
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user = db.query(User).filter(User.id == user_id).first()

    if not user or user.status != "active":
        raise HTTPException(status_code=401, detail="Account unavailable")

    return user


def require_role(*roles):
    def checker(user=Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="Permission denied")
        return user
    return checker


def seed_demo_data(db: Session):
    if db.query(User).count() > 0:
        return

    demo_users = [
        User(
            name="Rahul Verma",
            email="rahul.driver@voltshare.in",
            password_hash=hash_password("Driver@123"),
            role="driver",
            wallet_balance=450.0,
            joined="Oct 2025"
        ),
        User(
            name="Aarav Sharma",
            email="aarav.host@voltshare.in",
            password_hash=hash_password("Host@123"),
            role="host",
            wallet_balance=3420.0,
            joined="Aug 2025"
        ),
        User(
            name="Priya Nair",
            email="priya.host@voltshare.in",
            password_hash=hash_password("Host@123"),
            role="host",
            wallet_balance=1890.0,
            joined="Sep 2025"
        ),
        User(
            name="Karan Mehta",
            email="karan.admin@voltshare.in",
            password_hash=hash_password("Admin@123"),
            role="admin",
            wallet_balance=0.0,
            joined="Jan 2025"
        )
    ]

    db.add_all(demo_users)
    db.commit()

    for user in demo_users:
        db.refresh(user)

    stations = [
        Station(
            name="Koramangala Green Hub",
            address="80 Feet Rd, 4th Block, Koramangala, Bengaluru",
            lat=12.9352, lng=77.6245,
            power="60 kW Fast DC",
            connector="CCS2 / Type 2",
            price=18.5,
            status="active",
            rating=4.8,
            reviews=42,
            host_id=demo_users[1].id,
            available_slots=json.dumps([
                "09:00 - 10:00", "11:00 - 12:00",
                "14:00 - 15:00", "17:00 - 18:00"
            ]),
            image="https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=600"
        ),
        Station(
            name="Indiranagar Solar Plug",
            address="100 Feet Rd, Indiranagar, Bengaluru",
            lat=12.9784, lng=77.6408,
            power="22 kW AC Dual",
            connector="Type 2",
            price=14.0,
            status="active",
            rating=4.9,
            reviews=89,
            host_id=demo_users[2].id,
            available_slots=json.dumps([
                "10:00 - 11:00", "13:00 - 14:00",
                "15:30 - 16:30", "18:00 - 19:00"
            ]),
            image="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=600"
        ),
        Station(
            name="Whitefield Tech Park ChargePoint",
            address="ITPL Main Rd, Whitefield, Bengaluru",
            lat=12.9850, lng=77.7260,
            power="120 kW Ultra-Fast",
            connector="CCS2 High Power",
            price=22.0,
            status="active",
            rating=4.6,
            reviews=31,
            host_id=demo_users[1].id,
            available_slots=json.dumps([
                "08:00 - 09:00", "12:00 - 13:00",
                "16:00 - 17:00"
            ]),
            image="https://images.unsplash.com/photo-1647166545674-ce28ce93bdca?auto=format&fit=crop&q=80&w=600"
        ),
        Station(
            name="HSR Layout Eco Volt",
            address="27th Main Rd, HSR Layout Sector 1, Bengaluru",
            lat=12.9121, lng=77.6445,
            power="15 kW AC Wallbox",
            connector="Type 2",
            price=12.5,
            status="offline",
            rating=4.5,
            reviews=19,
            host_id=demo_users[2].id,
            available_slots="[]",
            image="https://images.unsplash.com/photo-1558441719-67450807e98a?auto=format&fit=crop&q=80&w=600"
        )
    ]

    db.add_all(stations)
    db.commit()

    db.add_all([
        Booking(
            station_id=stations[0].id,
            driver_id=demo_users[0].id,
            date="2026-12-10",
            time_slot="11:00 - 12:00",
            status="Confirmed",
            cost=18.5,
            vehicle="Nexon EV Max (KA-01-EQ-9921)"
        ),
        Booking(
            station_id=stations[1].id,
            driver_id=demo_users[0].id,
            date="2026-12-11",
            time_slot="15:30 - 16:30",
            status="Pending Host Approval",
            cost=14.0,
            vehicle="Nexon EV Max (KA-01-EQ-9921)"
        )
    ])

    db.add(
        KYCRequest(
            host_id=demo_users[2].id,
            property_type="Residential Gated Complex",
            document_type="Aadhaar + Electricity Bill",
            status="pending"
        )
    )

    db.commit()


@app.on_event("startup")
def startup():
    db = next(get_db())
    try:
        seed_demo_data(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "application": "VoltShare API",
        "status": "healthy",
        "database": "SQLite"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}


# ---------------- AUTH ----------------

@app.post("/api/auth/register")
def register(data: RegisterInput, db: Session = Depends(get_db)):
    if data.role not in ["driver", "host"]:
        raise HTTPException(status_code=400, detail="Invalid registration role")

    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        role=data.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.role)
    return {"access_token": token, "token_type": "bearer", "user": user_output(user)}


@app.post("/api/auth/login")
def login(data: LoginInput, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    if user.role != data.role:
        raise HTTPException(status_code=403, detail="Choose the correct account role")

    if user.status != "active":
        raise HTTPException(status_code=403, detail="Account is suspended")

    token = create_access_token(user.id, user.role)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user_output(user)
    }


@app.get("/api/auth/me")
def me(user=Depends(get_current_user)):
    return user_output(user)


# ---------------- STATIONS ----------------

@app.get("/api/stations")
def list_stations(db: Session = Depends(get_db)):
    stations = db.query(Station).order_by(Station.id).all()
    return [station_output(s) for s in stations]


@app.post("/api/stations")
def create_station(
    data: StationInput,
    db: Session = Depends(get_db),
    user=Depends(require_role("host"))
):
    station = Station(
        **data.model_dump(),
        host_id=user.id,
        available_slots=json.dumps([
            "09:00 - 10:00", "11:00 - 12:00", "15:00 - 16:00"
        ])
    )
    db.add(station)
    db.commit()
    db.refresh(station)
    return station_output(station)


@app.get("/api/stations/mine")
def my_stations(db: Session = Depends(get_db), user=Depends(require_role("host"))):
    stations = db.query(Station).filter(Station.host_id == user.id).all()
    return [station_output(s) for s in stations]


@app.patch("/api/stations/{station_id}/status")
def toggle_station(
    station_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    station = db.query(Station).filter(Station.id == station_id).first()
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")

    if user.role != "admin" and station.host_id != user.id:
        raise HTTPException(status_code=403, detail="Not your station")

    station.status = "offline" if station.status == "active" else "active"
    db.commit()
    return station_output(station)


# ---------------- BOOKINGS ----------------

@app.get("/api/bookings/mine")
def my_bookings(db: Session = Depends(get_db), user=Depends(get_current_user)):
    query = db.query(Booking)
    if user.role == "driver":
        query = query.filter(Booking.driver_id == user.id)
    elif user.role == "host":
        query = query.join(Station).filter(Station.host_id == user.id)

    return [booking_output(b) for b in query.order_by(Booking.id.desc()).all()]


@app.post("/api/bookings")
def create_booking(
    data: BookingInput,
    db: Session = Depends(get_db),
    user=Depends(require_role("driver"))
):
    station = db.query(Station).filter(Station.id == data.station_id).first()

    if not station or station.status != "active":
        raise HTTPException(status_code=404, detail="Station unavailable")

    if data.time_slot not in json.loads(station.available_slots or "[]"):
        raise HTTPException(status_code=400, detail="Invalid time slot")

    if user.wallet_balance < station.price:
        raise HTTPException(status_code=400, detail="Insufficient wallet balance")

    duplicate = db.query(Booking).filter(
        Booking.station_id == station.id,
        Booking.date == data.date,
        Booking.time_slot == data.time_slot,
        Booking.status.in_(["Confirmed", "Approved", "Pending Host Approval"])
    ).first()

    if duplicate:
        raise HTTPException(status_code=409, detail="This slot is already booked")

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
    db.add(Transaction(
        user_id=user.id,
        transaction_type="booking",
        amount=-station.price,
        description=f"Booking at {station.name}"
    ))
    db.commit()
    db.refresh(booking)

    return booking_output(booking)


@app.patch("/api/bookings/{booking_id}/status")
def update_booking_status(
    booking_id: int,
    status: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if user.role == "host":
        if booking.station.host_id != user.id:
            raise HTTPException(status_code=403, detail="Not your booking")
        if status not in ["Approved", "Declined"]:
            raise HTTPException(status_code=400, detail="Invalid host action")
    elif user.role == "driver":
        if booking.driver_id != user.id or status != "Cancelled":
            raise HTTPException(status_code=403, detail="Not allowed")
    elif user.role != "admin":
        raise HTTPException(status_code=403, detail="Not allowed")

    if booking.status in ["Declined", "Cancelled"]:
        raise HTTPException(status_code=400, detail="Booking already closed")

    if status in ["Declined", "Cancelled"]:
        booking.driver.wallet_balance += booking.cost
        db.add(Transaction(
            user_id=booking.driver_id,
            transaction_type="refund",
            amount=booking.cost,
            description=f"Refund for booking {booking.id}"
        ))

    booking.status = status
    db.commit()
    return booking_output(booking)


@app.patch("/api/bookings/{booking_id}/reschedule")
def reschedule_booking(
    booking_id: int,
    time_slot: str,
    db: Session = Depends(get_db),
    user=Depends(require_role("driver"))
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.driver_id == user.id
    ).first()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if time_slot not in json.loads(booking.station.available_slots or "[]"):
        raise HTTPException(status_code=400, detail="Invalid time slot")

    booking.time_slot = time_slot
    booking.status = "Rescheduled"
    db.commit()
    return booking_output(booking)


# ---------------- WALLET ----------------

@app.get("/api/wallet")
def wallet(db: Session = Depends(get_db), user=Depends(get_current_user)):
    transactions = db.query(Transaction).filter(
        Transaction.user_id == user.id
    ).order_by(Transaction.created_at.desc()).all()

    return {
        "balance": user.wallet_balance,
        "transactions": [
            {
                "id": t.id,
                "type": t.transaction_type,
                "amount": t.amount,
                "description": t.description,
                "status": t.status,
                "date": t.created_at.isoformat()
            } for t in transactions
        ]
    }


@app.post("/api/wallet/topup")
def top_up(
    data: TopUpInput,
    db: Session = Depends(get_db),
    user=Depends(require_role("driver"))
):
    user.wallet_balance += data.amount
    db.add(Transaction(
        user_id=user.id,
        transaction_type="topup",
        amount=data.amount,
        description="Demo wallet top-up (not a real UPI payment)"
    ))
    db.commit()
    return {"balance": user.wallet_balance, "message": "Demo top-up recorded"}


@app.post("/api/wallet/withdraw")
def withdraw(
    data: WithdrawalInput,
    db: Session = Depends(get_db),
    user=Depends(require_role("host"))
):
    if data.amount > user.wallet_balance:
        raise HTTPException(status_code=400, detail="Insufficient host balance")

    user.wallet_balance -= data.amount
    db.add(Transaction(
        user_id=user.id,
        transaction_type="withdrawal",
        amount=-data.amount,
        description="Demo withdrawal record (not a real bank transfer)"
    ))
    db.commit()
    return {"balance": user.wallet_balance, "message": "Demo withdrawal recorded"}


# ---------------- HOST EARNINGS ----------------

@app.get("/api/host/earnings")
def host_earnings(db: Session = Depends(get_db), user=Depends(require_role("host"))):
    completed = db.query(Booking).join(Station).filter(
        Station.host_id == user.id,
        Booking.status.in_(["Approved", "Confirmed"])
    ).all()

    return {
        "balance": user.wallet_balance,
        "total_bookings": len(completed),
        "total_earnings": sum(b.cost for b in completed)
    }


# ---------------- KYC ----------------

@app.get("/api/kyc")
def list_kyc(db: Session = Depends(get_db), user=Depends(get_current_user)):
    query = db.query(KYCRequest)
    if user.role == "host":
        query = query.filter(KYCRequest.host_id == user.id)
    elif user.role != "admin":
        raise HTTPException(status_code=403, detail="Not allowed")

    requests = query.order_by(KYCRequest.id.desc()).all()
    return [
        {
            "id": f"kyc-{k.id}",
            "db_id": k.id,
            "hostName": db.query(User).filter(User.id == k.host_id).first().name,
            "email": db.query(User).filter(User.id == k.host_id).first().email,
            "propertyType": k.property_type,
            "documentType": k.document_type,
            "date": k.submitted_at.date().isoformat(),
            "status": k.status
        } for k in requests
    ]


@app.post("/api/kyc")
def submit_kyc(
    data: KYCInput,
    db: Session = Depends(get_db),
    user=Depends(require_role("host"))
):
    request = KYCRequest(
        host_id=user.id,
        property_type=data.property_type,
        document_type=data.document_type
    )
    db.add(request)
    db.commit()
    db.refresh(request)
    return {"id": request.id, "status": request.status}


@app.patch("/api/kyc/{kyc_id}")
def review_kyc(
    kyc_id: int,
    status: str,
    db: Session = Depends(get_db),
    user=Depends(require_role("admin"))
):
    if status not in ["approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Status must be approved or rejected")

    request = db.query(KYCRequest).filter(KYCRequest.id == kyc_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="KYC request not found")

    request.status = status
    db.commit()
    return {"message": f"KYC {status}"}


# ---------------- ADMIN ----------------

@app.get("/api/admin/users")
def admin_users(db: Session = Depends(get_db), user=Depends(require_role("admin"))):
    return [user_output(u) for u in db.query(User).order_by(User.id).all()]


@app.patch("/api/admin/users/{user_id}/status")
def admin_user_status(
    user_id: int,
    status: str,
    db: Session = Depends(get_db),
    user=Depends(require_role("admin"))
):
    if status not in ["active", "suspended"]:
        raise HTTPException(status_code=400, detail="Invalid status")

    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.role == "admin":
        raise HTTPException(status_code=400, detail="Cannot suspend admin")

    target.status = status
    db.commit()
    return user_output(target)


@app.get("/api/admin/stations")
def admin_stations(db: Session = Depends(get_db), user=Depends(require_role("admin"))):
    return [station_output(s) for s in db.query(Station).all()]


@app.get("/api/admin/dashboard")
def admin_dashboard(db: Session = Depends(get_db), user=Depends(require_role("admin"))):
    return {
        "users": db.query(User).count(),
        "drivers": db.query(User).filter(User.role == "driver").count(),
        "hosts": db.query(User).filter(User.role == "host").count(),
        "stations": db.query(Station).count(),
        "bookings": db.query(Booking).count(),
        "pending_kyc": db.query(KYCRequest).filter(KYCRequest.status == "pending").count()
    }
