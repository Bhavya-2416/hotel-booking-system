from abc import ABC, abstractmethod
from datetime import date, time
from uuid import uuid4
from pydantic import BaseModel, ConfigDict, Field


class Item(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, frozen=True)
    number: int = Field(gt=0, le=9999)
    category: str = Field(min_length=2, max_length=50)
    capacity: int = Field(gt=0, le=100)


class Room(Item):
    price: int = Field(gt=0, le=1000000)
    amenities: str = Field(min_length=2, max_length=200)


class RestaurantTable(Item):
    pass


class Guest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    number: int
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(pattern=r"^\+?[0-9]{7,15}$")
    guests: int = Field(gt=0, le=100)


class Stay(Guest):
    check_in: date
    check_out: date


class Dining(Guest):
    date_reserved: date
    time_reserved: time
    requests: str = Field(default="", max_length=300)


class Booking(ABC):
    def __init__(self, item, guest, start, end, owner):
        self.id = uuid4().hex[:12].upper()
        self.item = item
        self.guest = guest
        self.start = start
        self.end = end
        self.owner = owner
        self.__active = True

    @property
    def active(self):
        return self.__active

    def cancel(self):
        if not self.active:
            raise ValueError("Already cancelled.")
        self.__active = False

    def overlaps(self, start, end):
        return self.active and self.start < end and start < self.end

    @abstractmethod
    def get_booking_details(self):
        return dict(self.guest.model_dump(), id=self.id, category=self.item.category,
                    status="Confirmed" if self.active else "Cancelled")


class RoomBooking(Booking):
    def get_booking_details(self):
        nights = (self.end - self.start).days
        return dict(super().get_booking_details(), kind="rooms", nights=nights,
                    total=nights * self.item.price)


class TableReservation(Booking):
    def get_booking_details(self):
        return dict(super().get_booking_details(), kind="tables", total=0,
                    ends_at=self.end)
