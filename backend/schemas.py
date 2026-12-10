
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from typing import Optional

# Add these optional fields inside the existing RegisterInput class:
property_type: Optional[str] = None
document_type: Optional[str] = None


# Add this new class at the bottom:
class AdminHostInput(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    property_type: str = Field(min_length=2, max_length=150)
    document_type: str = Field(min_length=2, max_length=150)

class LoginInput(BaseModel):
    email: EmailStr
    password: str
    role: str


class RegisterInput(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: str
    property_type: Optional[str] = None
    document_type: Optional[str] = None


class StationInput(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    address: str = Field(min_length=5, max_length=250)
    lat: float = 12.95
    lng: float = 77.65
    power: str
    connector: str = "Type 2"
    price: float = Field(gt=0)
    image: Optional[str] = None


class BookingInput(BaseModel):
    station_id: int
    date: str
    time_slot: str
    vehicle: str = "EV"


class RescheduleInput(BaseModel):
    date: str
    time_slot: str


class StatusInput(BaseModel):
    status: str


class TopUpInput(BaseModel):
    amount: float = Field(gt=0, le=100000)


class WithdrawalInput(BaseModel):
    amount: float = Field(gt=0, le=100000)


class KYCInput(BaseModel):
    property_type: str
    document_type: str


class ReviewInput(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str = Field(default="", max_length=1000)


class ChatInput(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
