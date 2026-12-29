# HoneyNest

A local BCA demo for room bookings and restaurant reservations. All data lives in a single Python process. Restarting restores the sample rooms and tables and clears bookings.

## Launch

Use Python 3.11+ and Node.js 22+ with npm. From the project folder, install dependencies once on a fresh copy.

```sh
python -m pip install -r requirements.txt
npm install --prefix frontend
```

Then run one command.

```sh
python launch.py
```

On Windows, use `py` in place of `python` if Windows opens the Store. This workspace already has a local .venv and frontend dependencies. Run `py launch.py` here. The launcher prefers .venv when present. To reinstall packages there, run `.\.venv\Scripts\python.exe -m pip install -r requirements.txt`. Use npm.cmd if PowerShell blocks npm.ps1.

The launcher checks ports, starts FastAPI and Vite and opens [HoneyNest](http://127.0.0.1:5173). Leave the terminal open. Ctrl+C stops both servers. [Interactive API docs](http://127.0.0.1:8000/docs) are available while running.

## Try it

1. Open Rooms and select dates. Choose a room and enter your details. Two nights in room 101 cost ₹4,998. Checkout day is available for another stay.
2. Reserve a table. Each reservation lasts two hours using the computer's local time. A 6 pm booking blocks 7 pm but allows 8 pm. Reservations are free and meals are separate.
3. Open My Bookings in the same browser and cancel a booking. The browser stores only a random guest identifier for history. API clients should send the same X-Guest value on booking, history and cancellation requests.
4. Use Admin login in the footer with username **admin** and password **honey123**. Manage rooms and tables, view details or cancel bookings. Booking counts include cancelled history. Available rooms reflect today. The demo uses a plain X-Admin header and has no production authentication. Use fictional guest details only.

## Code guide

- backend/models.py uses Pydantic for input validation. Booking hides its active flag and changes it through cancel(). The abstract get_booking_details() defines the interface. RoomBooking and TableReservation inherit shared fields and override that method.
- backend/hotel_management.py keeps inventory and bookings in dictionaries. history() calls the same method on both types, producing stay totals or dining details. Overlap requires each interval to start before the other ends.
- backend/main.py exposes the FastAPI routes. Run only one worker so all requests share one collection.
- frontend/src/main.jsx contains the React Router pages and Axios calls. App.css handles responsive styling. The photos in frontend/public are from Unsplash. Contact details and location are illustrative.

## Verification

With both ports free, run `python smoke.py` (or `py smoke.py`). This starts both servers, checks conflicts, cancellation, pricing, inventory and dashboard access, then simulates Ctrl+C and checks port availability. To compile the frontend run `npm run build --prefix frontend`.

