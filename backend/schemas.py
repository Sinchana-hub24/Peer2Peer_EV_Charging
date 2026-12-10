from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class LoginInput(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)
    role: str


class RegisterInput(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: str


class StationInput(BaseModel):
    name: str
    address: str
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
    amount: float = Field(gt=0)


class WithdrawalInput(BaseModel):
    amount: float = Field(gt=0)


class KYCInput(BaseModel):
    property_type: str
    document_type: str