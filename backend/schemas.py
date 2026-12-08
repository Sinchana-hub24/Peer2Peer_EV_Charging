
from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class LoginInput(BaseModel):
    email: EmailStr
    password: str
    role: str


class RegisterInput(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)
    role: str


class StationInput(BaseModel):
    name: str
    address: str
    lat: float = 12.9500
    lng: float = 77.6500
    power: str
    connector: str = "Type 2"
    price: float = Field(gt=0)
    image: Optional[str] = None


class BookingInput(BaseModel):
    station_id: int
    date: str
    time_slot: str
    vehicle: str = "EV"


class TopUpInput(BaseModel):
    amount: float = Field(gt=0)


class WithdrawalInput(BaseModel):
    amount: float = Field(gt=0)


class KYCInput(BaseModel):
    property_type: str
    document_type: str
