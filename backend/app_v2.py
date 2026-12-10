import json, os
from datetime import date
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
import jwt
from database import Base, engine, get_db, SessionLocal
from models import User, Station, Booking, Transaction, KYCRequest
from schemas import LoginInput, RegisterInput, StationInput, BookingInput, RescheduleInput, StatusInput, TopUpInput, WithdrawalInput, KYCInput
from auth import hash_password, verify_password, create_access_token, decode_access_token
from fastapi.security import HTTPBearer

security = HTTPBearer()

Base.metadata.create_all(bind=engine)
app=FastAPI(title="VoltShare API",version="2.0.0")
app.add_middleware(CORSMiddleware,allow_origins=[x.strip() for x in os.getenv("CORS_ORIGINS","http://localhost:5173,http://127.0.0.1:5173").split(",")],allow_credentials=True,allow_methods=["*"],allow_headers=["*"])

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials

def current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        user_id = int(payload["sub"])

        user = db.query(User).filter(User.id == user_id).first()

        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        return user

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )
def role(*roles):
    def check(u=Depends(current_user)):
        if u.role not in roles: raise HTTPException(403,"Permission denied")
        return u
    return check
def output_user(u):
    return {"id":u.id,"db_id":u.id,"name":u.name,"email":u.email,"role":u.role,"status":u.status,"wallet":u.wallet_balance,"wallet_balance":u.wallet_balance,"joined":u.joined}
def output_station(s):
    return {"id":f"st-{s.id}","db_id":s.id,"name":s.name,"address":s.address,"lat":s.lat,"lng":s.lng,"power":s.power,"connector":s.connector,"price":s.price,"status":s.status,"rating":s.rating,"reviews":s.reviews,"host":s.host.name if s.host else "","hostId":s.host_id,"availableSlots":json.loads(s.available_slots or "[]"),"image":s.image or ""}
def output_booking(b):
    return {"id":f"bk-{b.id}","db_id":b.id,"stationId":f"st-{b.station_id}","station_id":b.station_id,"stationName":b.station.name,"station_name":b.station.name,"date":b.date,"timeSlot":b.time_slot,"time_slot":b.time_slot,"status":b.status,"cost":b.cost,"driverName":b.driver.name,"driver_name":b.driver.name,"vehicle":b.vehicle}
def tx(db,uid,kind,amount,desc):
    db.add(Transaction(user_id=uid,transaction_type=kind,amount=amount,description=desc,status="completed"))

def seed(db):
    demo_users = [
        {
            "name": "Rahul Verma",
            "email": "rahul.driver@voltshare.in",
            "password": "Driver@123",
            "role": "driver",
        },
        {
            "name": "Aarav Sharma",
            "email": "aarav.host@voltshare.in",
            "password": "Host@123",
            "role": "host",
        },
        {
            "name": "Priya Nair",
            "email": "priya.host@voltshare.in",
            "password": "Host@123",
            "role": "host",
        },
        {
            "name": "Karan Mehta",
            "email": "karan.admin@voltshare.in",
            "password": "Admin@123",
            "role": "admin",
        },
    ]

    # Create missing demo users or reset their demo passwords.
    for item in demo_users:
        user = db.query(User).filter(
            User.email == item["email"]
        ).first()

        if user is None:
            user = User(
                name=item["name"],
                email=item["email"],
                password_hash=hash_password(item["password"]),
                role=item["role"],
                status="active",
                wallet_balance=450 if item["role"] == "driver" else 0,
            )
            db.add(user)
        else:
            user.password_hash = hash_password(item["password"])
            user.role = item["role"]
            user.status = "active"

    db.commit()

    # Add sample stations only if none exist.
    if db.query(Station).count() == 0:
        host = db.query(User).filter(
            User.email == "aarav.host@voltshare.in"
        ).first()

        stations = [
            Station(
                name="Koramangala Green Hub",
                address="80 Feet Rd, Koramangala, Bengaluru",
                lat=12.9352,
                lng=77.6245,
                power="60 kW Fast DC",
                connector="CCS2 / Type 2",
                price=18.5,
                status="active",
                rating=4.8,
                reviews=42,
                host_id=host.id,
                available_slots=json.dumps([
                    "09:00 - 10:00",
                    "11:00 - 12:00",
                    "14:00 - 15:00",
                    "17:00 - 18:00",
                ]),
            )
        ]

        db.add_all(stations)
        db.commit()
@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db: seed(db)
@app.get("/")
def root(): return {"application":"VoltShare API","status":"healthy"}
@app.get("/api/health")
def health(db:Session=Depends(get_db)):
    db.execute(text("SELECT 1")); return {"status":"healthy","database":"connected"}
@app.post("/api/auth/register")
def register(d:RegisterInput,db:Session=Depends(get_db)):
    if d.role not in ["driver","host"]: raise HTTPException(400,"Only drivers and hosts can register")
    if db.query(User).filter(User.email==d.email.lower()).first(): raise HTTPException(409,"Email already registered")
    u=User(name=d.name,email=d.email.lower(),password_hash=hash_password(d.password),role=d.role,wallet_balance=0,status="active")
    db.add(u); db.commit(); db.refresh(u)
    return {"access_token":create_access_token(u.id,u.role),"token_type":"bearer","user":output_user(u)}
@app.post("/api/auth/login")
def login(d:LoginInput,db:Session=Depends(get_db)):
    u=db.query(User).filter(User.email==d.email.lower()).first()
    if not u or not verify_password(d.password,u.password_hash): raise HTTPException(401,"Incorrect email or password")
    if u.role!=d.role: raise HTTPException(403,"Choose the correct account role")
    if u.status!="active": raise HTTPException(403,"Account suspended")
    return {"access_token":create_access_token(u.id,u.role),"token_type":"bearer","user":output_user(u)}
@app.get("/api/auth/me")
def me(u=Depends(current_user)): return output_user(u)
@app.get("/api/stations")
def stations(db:Session=Depends(get_db)): return [output_station(s) for s in db.query(Station).order_by(Station.id.desc()).all()]
@app.get("/api/stations/mine")
def my_stations(db:Session=Depends(get_db),u=Depends(role("host"))): return [output_station(s) for s in db.query(Station).filter(Station.host_id==u.id).all()]
@app.post("/api/stations")
def add_station(d:StationInput,db:Session=Depends(get_db),u=Depends(role("host"))):
    s=Station(name=d.name,address=d.address,lat=d.lat,lng=d.lng,power=d.power,connector=d.connector,price=d.price,status="active",host_id=u.id,available_slots=json.dumps(["09:00 - 10:00","11:00 - 12:00","15:00 - 16:00"]),image=d.image or "")
    db.add(s); db.commit(); db.refresh(s); return output_station(s)
@app.patch("/api/stations/{sid}/status")
def station_status(sid:int,d:StatusInput,db:Session=Depends(get_db),u=Depends(current_user)):
    s=db.query(Station).filter(Station.id==sid).first()
    if not s: raise HTTPException(404,"Station not found")
    if u.role!="admin" and (u.role!="host" or s.host_id!=u.id): raise HTTPException(403,"Not your station")
    if d.status not in ["active","offline"]: raise HTTPException(400,"Invalid status")
    s.status=d.status; db.commit(); return output_station(s)
@app.get("/api/bookings/mine")
def my_bookings(db:Session=Depends(get_db),u=Depends(current_user)):
    q=db.query(Booking)
    if u.role=="driver": q=q.filter(Booking.driver_id==u.id)
    if u.role=="host": q=q.join(Station).filter(Station.host_id==u.id)
    return [output_booking(b) for b in q.order_by(Booking.id.desc()).all()]
@app.post("/api/bookings")
def add_booking(d:BookingInput,db:Session=Depends(get_db),u=Depends(role("driver"))):
    s=db.query(Station).filter(Station.id==d.station_id,Station.status=="active").first()
    if not s: raise HTTPException(404,"Station unavailable")
    try: day=date.fromisoformat(d.date)
    except ValueError: raise HTTPException(400,"Invalid date")
    if day<date.today(): raise HTTPException(400,"Date is in the past")
    if d.time_slot not in json.loads(s.available_slots or "[]"): raise HTTPException(400,"Invalid slot")
    conflict=db.query(Booking).filter(Booking.station_id==s.id,Booking.date==d.date,Booking.time_slot==d.time_slot,Booking.status.in_(["Pending Host Approval","Approved","Confirmed","Rescheduled"])).first()
    if conflict: raise HTTPException(409,"Slot already booked")
    if u.wallet_balance<s.price: raise HTTPException(400,"Insufficient wallet balance")
    u.wallet_balance-=s.price
    b=Booking(station_id=s.id,driver_id=u.id,date=d.date,time_slot=d.time_slot,status="Pending Host Approval",cost=s.price,vehicle=d.vehicle)
    db.add(b); db.flush(); tx(db,u.id,"booking",-s.price,f"Booking at {s.name}"); db.commit(); db.refresh(b); return output_booking(b)
@app.patch("/api/bookings/{bid}/status")
def booking_status(bid:int,d:StatusInput,db:Session=Depends(get_db),u=Depends(current_user)):
    b=db.query(Booking).filter(Booking.id==bid).first()
    if not b: raise HTTPException(404,"Booking not found")
    status=d.status
    if u.role=="host":
        if b.station.host_id!=u.id or status not in ["Approved","Declined"]: raise HTTPException(403,"Not allowed")
        if b.status!="Pending Host Approval": raise HTTPException(409,"Already processed")
        if status=="Approved":
            b.station.host.wallet_balance+=b.cost; tx(db,b.station.host_id,"earning",b.cost,f"Booking #{bid} earnings")
        else:
            b.driver.wallet_balance+=b.cost; tx(db,b.driver_id,"refund",b.cost,f"Booking #{bid} refund")
    elif u.role=="driver":
        if b.driver_id!=u.id or status!="Cancelled": raise HTTPException(403,"Not allowed")
        b.driver.wallet_balance+=b.cost; tx(db,b.driver_id,"refund",b.cost,f"Booking #{bid} refund")
    elif u.role!="admin": raise HTTPException(403,"Not allowed")
    b.status=status; db.commit(); db.refresh(b); return output_booking(b)
@app.patch("/api/bookings/{bid}/reschedule")
def reschedule(bid:int,d:RescheduleInput,db:Session=Depends(get_db),u=Depends(role("driver"))):
    b=db.query(Booking).filter(Booking.id==bid,Booking.driver_id==u.id).first()
    if not b: raise HTTPException(404,"Booking not found")
    try: day=date.fromisoformat(d.date)
    except ValueError: raise HTTPException(400,"Invalid date")
    if day<date.today() or d.time_slot not in json.loads(b.station.available_slots or "[]"): raise HTTPException(400,"Invalid date or slot")
    conflict=db.query(Booking).filter(Booking.id!=bid,Booking.station_id==b.station_id,Booking.date==d.date,Booking.time_slot==d.time_slot,Booking.status.in_(["Pending Host Approval","Approved","Confirmed","Rescheduled"])).first()
    if conflict: raise HTTPException(409,"Slot already booked")
    b.date=d.date; b.time_slot=d.time_slot; b.status="Pending Host Approval"; db.commit(); return output_booking(b)
@app.get("/api/wallet")
def wallet(db:Session=Depends(get_db),u=Depends(current_user)):
    rows=db.query(Transaction).filter(Transaction.user_id==u.id).order_by(Transaction.id.desc()).all()
    return {"balance":u.wallet_balance,"transactions":[{"id":t.id,"type":t.transaction_type,"amount":t.amount,"description":t.description,"status":t.status,"date":t.created_at.isoformat() if t.created_at else ""} for t in rows]}
@app.post("/api/wallet/topup")
def topup(d:TopUpInput,db:Session=Depends(get_db),u=Depends(role("driver"))):
    u.wallet_balance+=d.amount; tx(db,u.id,"topup",d.amount,"Demo wallet top-up"); db.commit(); return {"balance":u.wallet_balance}
@app.post("/api/wallet/withdraw")
def withdraw(d:WithdrawalInput,db:Session=Depends(get_db),u=Depends(role("host"))):
    if d.amount>u.wallet_balance: raise HTTPException(400,"Insufficient balance")
    u.wallet_balance-=d.amount; tx(db,u.id,"withdrawal",-d.amount,"Demo withdrawal"); db.commit(); return {"balance":u.wallet_balance}
@app.get("/api/host/earnings")
def earnings(db:Session=Depends(get_db),u=Depends(role("host"))):
    rows=db.query(Booking).join(Station).filter(Station.host_id==u.id,Booking.status.in_(["Approved","Confirmed"])).all()
    return {"balance":u.wallet_balance,"total_bookings":len(rows),"total_earnings":sum(b.cost for b in rows)}
@app.get("/api/kyc")
def kyc_list(db:Session=Depends(get_db),u=Depends(current_user)):
    q=db.query(KYCRequest)
    if u.role=="host": q=q.filter(KYCRequest.host_id==u.id)
    elif u.role!="admin": raise HTTPException(403,"Not allowed")
    result=[]
    for k in q.all():
        h=db.query(User).filter(User.id==k.host_id).first()
        result.append({"id":f"kyc-{k.id}","db_id":k.id,"hostName":h.name if h else "","email":h.email if h else "","propertyType":k.property_type,"documentType":k.document_type,"date":k.submitted_at.date().isoformat(),"status":k.status})
    return result
@app.post("/api/kyc")
def kyc_submit(d:KYCInput,db:Session=Depends(get_db),u=Depends(role("host"))):
    k=KYCRequest(host_id=u.id,property_type=d.property_type,document_type=d.document_type,status="pending"); db.add(k); db.commit(); db.refresh(k); return {"id":f"kyc-{k.id}","db_id":k.id,"status":k.status}
@app.patch("/api/kyc/{kid}")
def kyc_review(kid:int,d:StatusInput,db:Session=Depends(get_db),u=Depends(role("admin"))):
    if d.status not in ["approved","rejected"]: raise HTTPException(400,"Invalid KYC status")
    k=db.query(KYCRequest).filter(KYCRequest.id==kid).first()
    if not k: raise HTTPException(404,"KYC not found")
    k.status=d.status; db.commit(); return {"status":k.status}
@app.get("/api/admin/users")
def admin_users(db:Session=Depends(get_db),u=Depends(role("admin"))): return [output_user(x) for x in db.query(User).all()]
@app.patch("/api/admin/users/{uid}/status")
def user_status(uid:int,d:StatusInput,db:Session=Depends(get_db),u=Depends(role("admin"))):
    target=db.query(User).filter(User.id==uid).first()
    if not target or target.role=="admin": raise HTTPException(404,"User not found or protected")
    if d.status not in ["active","suspended"]: raise HTTPException(400,"Invalid status")
    target.status=d.status; db.commit(); return output_user(target)
@app.get("/api/admin/stations")
def admin_stations(db:Session=Depends(get_db),u=Depends(role("admin"))): return [output_station(s) for s in db.query(Station).all()]
@app.get("/api/admin/dashboard")
def admin_dashboard(db:Session=Depends(get_db),u=Depends(role("admin"))):
    return {"users":db.query(User).count(),"drivers":db.query(User).filter(User.role=="driver").count(),"hosts":db.query(User).filter(User.role=="host").count(),"stations":db.query(Station).count(),"bookings":db.query(Booking).count(),"pending_kyc":db.query(KYCRequest).filter(KYCRequest.status=="pending").count()}