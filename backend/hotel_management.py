from datetime import date, datetime, timedelta
from .models import Room, RestaurantTable, RoomBooking, TableReservation


class HotelManagementSystem:
    def __init__(self):
        self.rooms = {}
        self.tables = {}
        self.bookings = {}
        for number, category, capacity, price, extras in [
            (101, "Standard Room", 2, 2499, "Garden view, Queen bed"),
            (202, "Deluxe Room", 3, 3999, "Balcony, King bed"),
            (303, "Executive Room", 4, 5499, "Lounge, Breakfast"),
            (404, "Premium Suite", 5, 7999, "Private terrace, Bathtub"),
        ]:
            self.add(Room(number=number, category=category, capacity=capacity,
                          price=price, amenities="Wi-Fi, AC, " + extras))
        for number, category, capacity in [(1,"Couple",2), (2,"Family",6),
                                            (3,"Group",12), (4,"VIP",8)]:
            self.add(RestaurantTable(number=number, category=category+" Table",
                                     capacity=capacity))

    def collection(self, kind):
        return self.rooms if kind == "rooms" else self.tables

    def add(self, item):
        items = self.rooms if isinstance(item, Room) else self.tables
        if item.number in items:
            raise ValueError("Number already in use.")
        items[item.number] = item
        return item

    def remove(self, kind, number):
        items = self.collection(kind)
        if number not in items:
            raise ValueError("Item not found.")
        now = date.today() if kind == "rooms" else datetime.now()
        if any(b.item is items[number] and b.active and b.end > now
               for b in self.bookings.values()):
            raise ValueError("Cancel upcoming bookings first.")
        return items.pop(number)

    def available(self, item, start, end):
        return not any(b.item is item and b.overlaps(start, end)
                       for b in self.bookings.values())

    def inventory(self, kind, start, end):
        if end <= start:
            raise ValueError("Check-out must be after check-in.")
        return [dict(item.model_dump(), available=self.available(item, start, end))
                for item in self.collection(kind).values()]

    def book(self, kind, guest, owner):
        item = self.collection(kind).get(guest.number)
        if not item:
            raise ValueError("Selection no longer exists.")
        if guest.guests > item.capacity:
            raise ValueError("Too many guests for this selection.")
        if kind == "rooms":
            start, end = guest.check_in, guest.check_out
            if start < date.today() or end <= start:
                raise ValueError("Choose a valid stay starting today or later.")
            booking_type = RoomBooking
        else:
            start, end = table_window(guest.date_reserved, guest.time_reserved)
            if start <= datetime.now():
                raise ValueError("Choose a future time.")
            booking_type = TableReservation
        if not self.available(item, start, end):
            raise ValueError("Already booked. Please choose another option.")
        booking = booking_type(item, guest, start, end, owner)
        self.bookings[booking.id] = booking
        return booking.get_booking_details()

    def history(self, owner=None):
        return [b.get_booking_details() for b in reversed(self.bookings.values())
                if owner is None or b.owner == owner]

    def cancel(self, booking_id, owner):
        booking = self.bookings.get(booking_id)
        if not booking or (owner is not None and owner != booking.owner):
            raise ValueError("Booking not found.")
        booking.cancel()
        return booking.get_booking_details()


def table_window(day, hour):
    start = datetime.combine(day, hour)
    if start.tzinfo or day == date.max:
        raise ValueError("Use local time and a valid date.")
    return start, start + timedelta(hours=2)
