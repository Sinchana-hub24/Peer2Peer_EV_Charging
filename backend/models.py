
from datetime import datetime

from sqlalchemy import (
    Column, Integer, String, Float, ForeignKey,
    DateTime, Text, UniqueConstraint
)
from sqlalchemy.orm import relationship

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
    transactions = relationship("Transaction", back_populates="user")
    reviews = relationship("Review", back_populates="driver")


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
    rating = Column(Float, default=0.0)
    reviews = Column(Integer, default=0)
    host_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    available_slots = Column(Text, default="[]")
    image = Column(Text, nullable=True)

    host = relationship("User", back_populates="stations")
    bookings = relationship("Booking", back_populates="station")
    review_items = relationship("Review", back_populates="station")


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
    review = relationship("Review", back_populates="booking", uselist=False)


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    transaction_type = Column(String(30), nullable=False)
    amount = Column(Float, nullable=False)
    description = Column(String(250))
    status = Column(String(30), default="completed")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="transactions")


class KYCRequest(Base):
    __tablename__ = "kyc_requests"

    id = Column(Integer, primary_key=True, index=True)
    host_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    property_type = Column(String(150))
    document_type = Column(String(150))
    status = Column(String(30), default="pending")
    submitted_at = Column(DateTime, default=datetime.utcnow)
    admin_note = Column(String(300))


class Review(Base):
    __tablename__ = "reviews"
    __table_args__ = (
        UniqueConstraint("booking_id", name="uq_review_booking"),
    )

    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=False)
    station_id = Column(Integer, ForeignKey("stations.id"), nullable=False)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(Integer, nullable=False)
    comment = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    booking = relationship("Booking", back_populates="review")
    station = relationship("Station", back_populates="review_items")
    driver = relationship("User", back_populates="reviews")


class KYCDocument(Base):
    __tablename__ = "kyc_documents"

    id = Column(Integer, primary_key=True, index=True)
    kyc_request_id = Column(
        Integer,
        ForeignKey("kyc_requests.id"),
        nullable=False
    )

    original_filename = Column(String(255), nullable=False)
    storage_path = Column(String(500), nullable=False)
    content_type = Column(String(100))

    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # OCR results
    extracted_text = Column(Text, default="")

    # CLIP classification results
    predicted_document_type = Column(String(150))
    clip_similarity = Column(Float)

    processing_status = Column(String(30), default="pending")
