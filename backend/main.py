from datetime import date, time, datetime, timedelta
from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from .hotel_management import HotelManagementSystem, table_window
from .models import Room, RestaurantTable, Stay, Dining

app = FastAPI(title="HoneyNest")
app.add_middleware(CORSMiddleware,
                   allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_methods=["*"], allow_headers=["*"])
hotel = HotelManagementSystem()


@app.exception_handler(ValueError)
async def invalid(request: Request, exc: ValueError):
    return JSONResponse({"detail": str(exc)}, status_code=400)


def admin(key):
    if key != "admin:honey123":
        raise HTTPException(401, "Incorrect admin login.")


def viewer(key, guest):
    if key:
        admin(key)
        return None
    return guest


@app.get("/rooms")
async def rooms(check_in: date | None = None, check_out: date | None = None):
    start = check_in or date.today()
    if start == date.max:
        raise ValueError("Choose an earlier date.")
    return hotel.inventory("rooms", start, check_out or start + timedelta(days=1))


@app.get("/tables")
async def tables(date_reserved: date | None = None, time_reserved: time | None = None):
    now = datetime.now()
    return hotel.inventory("tables", *table_window(date_reserved or now.date(),
                                                    time_reserved or now.time()))


@app.post("/rooms")
async def add_room(room: Room, x_admin: str = Header("")):
    admin(x_admin)
    return hotel.add(room)


@app.post("/tables")
async def add_table(table: RestaurantTable, x_admin: str = Header("")):
    admin(x_admin)
    return hotel.add(table)


@app.delete("/rooms/{room_id}")
async def remove_room(room_id: int, x_admin: str = Header("")):
    admin(x_admin)
    return hotel.remove("rooms", room_id)


@app.delete("/tables/{table_id}")
async def remove_table(table_id: int, x_admin: str = Header("")):
    admin(x_admin)
    return hotel.remove("tables", table_id)


@app.post("/bookings/room")
async def book_room(stay: Stay, x_guest: str = Header(..., min_length=1)):
    return hotel.book("rooms", stay, x_guest)


@app.post("/bookings/table")
async def book_table(dining: Dining, x_guest: str = Header(..., min_length=1)):
    return hotel.book("tables", dining, x_guest)


@app.get("/bookings")
async def bookings(x_admin: str = Header(""), x_guest: str = Header("")):
    return hotel.history(viewer(x_admin, x_guest))


@app.delete("/bookings/{booking_id}")
async def cancel(booking_id: str, x_admin: str = Header(""), x_guest: str = Header("")):
    return hotel.cancel(booking_id, viewer(x_admin, x_guest))


@app.get("/admin/dashboard")
async def dashboard(x_admin: str = Header("")):
    admin(x_admin)
    history = hotel.history()
    return {"Total rooms": len(hotel.rooms),
            "Available today": sum(r["available"] for r in await rooms()),
            "Room bookings": sum(b["kind"] == "rooms" for b in history),
            "Total tables": len(hotel.tables),
            "Reservations": sum(b["kind"] == "tables" for b in history),
            "recent": history[:5]}
