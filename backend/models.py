
from sqlalchemy import (
    Column, Integer, String, Float, ForeignKey, DateTime, Text
)
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(300), nullable=False)
    role = Column(String(20), nullable=False)
    status = Column(String(20), default="active")
    wallet_balance = Column(Float, default=0.0)
    joined = Column(String(30), default="Dec 2026")
    upi_id = Column(String(100), nullable=True)

    stations = relationship("Station", back_populates="host")
    bookings = relationship("Booking", back_populates="driver")


class Station(Base):
    __tablename__ = "stations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    address = Column(String(250), nullable=False)
    lat = Column(Float, default=12.9716)
    lng = Column(Float, default=77.5946)
    power = Column(String(80), nullable=False)
    connector = Column(String(100), default="Type 2")
    price = Column(Float, nullable=False)
    status = Column(String(20), default="active")
    rating = Column(Float, default=5.0)
    reviews = Column(Integer, default=0)
    host_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    available_slots = Column(Text, default="[]")
    image = Column(Text, nullable=True)

    host = relationship("User", back_populates="stations")
    bookings = relationship("Booking", back_populates="station")


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    station_id = Column(Integer, ForeignKey("stations.id"), nullable=False)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(String(20), nullable=False)
    time_slot = Column(String(50), nullable=False)
    status = Column(String(40), default="Pending Host Approval")
    cost = Column(Float, nullable=False)
    vehicle = Column(String(150), default="EV")
    created_at = Column(DateTime, default=datetime.utcnow)

    station = relationship("Station", back_populates="bookings")
    driver = relationship("User", back_populates="bookings")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    transaction_type = Column(String(30), nullable=False)
    amount = Column(Float, nullable=False)
    description = Column(String(250))
    status = Column(String(30), default="completed")
    created_at = Column(DateTime, default=datetime.utcnow)


class KYCRequest(Base):
    __tablename__ = "kyc_requests"

    id = Column(Integer, primary_key=True, index=True)
    host_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    property_type = Column(String(150))
    document_type = Column(String(150))
    status = Column(String(30), default="pending")
    submitted_at = Column(DateTime, default=datetime.utcnow)
    admin_note = Column(String(300))
