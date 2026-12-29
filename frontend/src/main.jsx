import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  BedDouble,
  Utensils,
  CalendarDays,
  Menu,
  Users,
  Wifi,
  Dumbbell,
  Waves,
  Car,
  Star,
  X,
} from "lucide-react";
import axios from "axios";
import "@fontsource/playfair-display/latin-600.css";
import "@fontsource/cormorant-garamond/latin-700.css";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/montserrat/latin-600.css";
import "@fontsource/dm-serif-display/latin-400-italic.css";
import "./App.css";

localStorage.guest ||= crypto.randomUUID();
const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: { "X-Guest": localStorage.guest },
});
const money = (n) => "₹" + n.toLocaleString("en-IN");
function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function errorText(e) {
  const detail = e.response?.data.detail;
  if (Array.isArray(detail))
    return detail[0].loc.at(-1) + " • " + detail[0].msg;
  return detail || "Cannot reach the hotel server. Check launch.py.";
}
function Logo() {
  return (
    <Link className="logo" to="/">
      <svg
        width="44"
        height="46"
        viewBox="0 0 44 46"
        fill="none"
        stroke="#d99524"
        strokeWidth="2.6"
      >
        {[
          [12, 25],
          [31, 25],
          [21.5, 9],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={"translate(" + x + " " + y + ")"}
            d="M0 -8 7 -4V4L0 8 -7 4V-4Z"
            strokeLinejoin="round"
          />
        ))}
        <path d="M12 36l9.5 6 9.5-6" />
      </svg>
      Honey<span>Nest</span>
    </Link>
  );
}
function App() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location]);
  return (
    <>
      <header>
        <Logo />
        <nav className={open ? "open" : ""}>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/rooms">Rooms</NavLink>
          <NavLink to="/restaurant">Restaurant</NavLink>
          <Link to="/#about">About</Link>
          <Link to="/#contact">Contact</Link>
        </nav>
        <Link className="btn" to="/bookings">
          <CalendarDays />
          My Bookings
        </Link>
        <button
          className="menu"
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/rooms" element={<Reserve key="rooms" room />} />
        <Route path="/restaurant" element={<Reserve key="tables" />} />
        <Route path="/bookings" element={<Records key="guest" />} />
        <Route path="/admin" element={<Records key="admin" admin />} />
      </Routes>
      <footer id="contact">
        <Logo />
        <span>Udaipur, Rajasthan</span>
        <span>+91 98765 43210</span>
        <span>stay@honeynest.example</span>
        <Link to="/admin">Admin login</Link>
      </footer>
    </>
  );
}
function Home() {
  const [slide, setSlide] = useState(0);
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/rooms")
      .then((r) => setRooms(r.data))
      .catch((e) => setError(errorText(e)));
  }, []);
  return (
    <>
      <div
        className="hero"
        style={{ backgroundImage: "url(/" + [0, 1, 5, 6][slide] + ".jpg)" }}
      >
        <div className="intro">
          <div className="stars">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} fill="currentColor" size={16} />
            ))}
            <i /> WELCOME TO HONEYNEST
          </div>
          <h1>
            Experience Comfort.
            <br />
            <em>Taste Luxury.</em>
          </h1>
          <p>
            Discover elegant stays and unforgettable dining
            <br className="desktop" /> in the heart of Udaipur.
          </p>
          <div className="row">
            <Link className="btn" to="/rooms">
              <BedDouble />
              Book a Room
            </Link>
            <Link className="btn outline" to="/restaurant">
              <Utensils />
              Reserve a Table
            </Link>
          </div>
        </div>
        <div className="controls">
          <div className="dots">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                aria-label={"Show photo " + (i + 1)}
                className={slide === i ? "on" : ""}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
          <button
            aria-label="Previous photo"
            onClick={() => setSlide((slide + 3) % 4)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next photo"
            onClick={() => setSlide((slide + 1) % 4)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <section>
        <small>Our accommodations</small>
        <div className="between">
          <h2>Featured Rooms</h2>
          <Link className="more" to="/rooms">
            View All Rooms <ArrowRight />
          </Link>
        </div>
        {error}
        <div className="grid">
          {rooms.slice(0, 3).map((r, i) => (
            <Link key={r.number} to={"/rooms?number=" + r.number}>
              <Card item={r} index={i} />
            </Link>
          ))}
        </div>
      </section>
      <section className="dining">
        <img src="/5.jpg" alt="HoneyNest dining room" />
        <div>
          <small>Restaurant</small>
          <h2>Dining at HoneyNest</h2>
          <p>
            Enjoy local flavours and seasonal dishes, from intimate dinners to
            family gatherings.
          </p>
          <Link className="btn" to="/restaurant">
            Reserve a Table <ArrowRight />
          </Link>
        </div>
      </section>
      <section id="about">
        <small>About HoneyNest</small>
        <h2>Hotel Facilities</h2>
        <p>
          Our Udaipur hotel brings rooms, dining and leisure together under one
          roof.
        </p>
        <div className="row">
          <Wifi /> Free Wi-Fi <Waves /> Pool <Dumbbell /> Gym <Car /> Parking
        </div>
      </section>
    </>
  );
}
function Card({ item: r, index }) {
  return (
    <article>
      {r.price && (
        <img src={"/" + ((index % 4) + 1) + ".jpg"} alt={r.category} />
      )}
      <div className="pad">
        <div className="between">
          #{r.number}{" "}
          <span className={r.available ? "green" : "error"}>
            {r.available ? "Available" : "Booked"}
          </span>
        </div>
        <h3>{r.category}</h3>
        <div className="row">
          <Users size={17} /> Up to {r.capacity} guests
        </div>
        <p>{r.amenities}</p>
        {r.price && <strong>{money(r.price)} / night</strong>}
      </div>
    </article>
  );
}
function Field({ label, name, type = "text", ...props }) {
  return (
    <label>
      {label}
      <input required type={type} name={name} {...props} />
    </label>
  );
}
function Reserve({ room }) {
  const kind = room ? "rooms" : "tables";
  const [dates, setDates] = useState(
    room
      ? { check_in: day(), check_out: day(1) }
      : { date_reserved: day(1), time_reserved: "19:00" },
  );
  const [selected, select] = useState(
    new URLSearchParams(location.search).get("number") || "",
  );
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const item = items.find((i) => i.number === Number(selected));
  useEffect(() => {
    let current = true;
    setItems([]);
    setError("");
    api
      .get("/" + kind, { params: dates })
      .then((r) => {
        if (current) setItems(r.data);
      })
      .catch((e) => {
        if (current) setError(errorText(e));
      });
    return () => {
      current = false;
    };
  }, [dates, kind, result]);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const response = await api.post(
        "/bookings/" + (room ? "room" : "table"),
        Object.fromEntries(new FormData(e.target)),
      );
      setResult(response.data);
      select("");
      window.scrollTo(0, 0);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <small>HoneyNest</small>
      <h2>{room ? "Book a Room" : "Reserve a Table"}</h2>
      {result ? (
        <article className="pad">
          <h3>Booking confirmed</h3>
          <Detail b={result} />
          <div className="row">
            <button onClick={() => setResult(null)}>Book again</button>
            <Link to="/bookings">My Bookings →</Link>
          </div>
        </article>
      ) : (
        <form onSubmit={submit}>
          <div className="row">
            {Object.keys(dates).map((key, i) => (
              <Field
                key={key}
                name={key}
                label={
                  (room
                    ? ["Check-in", "Check-out"]
                    : ["Reservation date", "Time (2 hours)"])[i]
                }
                type={key === "time_reserved" ? "time" : "date"}
                min={key === "time_reserved" ? undefined : day()}
                value={dates[key]}
                onChange={(e) => setDates({ ...dates, [key]: e.target.value })}
              />
            ))}
          </div>
          <p>Choose a {room ? "room" : "table"} for your dates.</p>
          <div className="grid four">
            {items.map((r, i) => (
              <button
                className={"choice " + (item === r ? "selected" : "")}
                type="button"
                disabled={!r.available}
                key={r.number}
                onClick={() => select(String(r.number))}
              >
                <Card item={r} index={i} />
              </button>
            ))}
          </div>
          <article className="pad">
            <div className="row">
              <Field
                name="name"
                label="Full name"
                minLength={2}
                maxLength={80}
              />
              <Field
                name="phone"
                label="Phone number"
                type="tel"
                pattern="[+]?[0-9]{7,15}"
                title="7–15 digits, optional leading +"
              />
              <Field
                name="guests"
                label="Guests"
                type="number"
                min="1"
                max={item?.capacity || 100}
                defaultValue="1"
              />
              <label>
                {room ? "Room" : "Table"}
                <select
                  name="number"
                  required
                  value={item?.available ? selected : ""}
                  onChange={(e) => select(e.target.value)}
                >
                  <option value="">Choose…</option>
                  {items
                    .filter((i) => i.available)
                    .map((i) => (
                      <option key={i.number} value={i.number}>
                        #{i.number} {i.category}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            {!room && (
              <Field
                name="requests"
                label="Special requests (optional)"
                required={false}
                maxLength={300}
              />
            )}
            <p>
              {item?.available && room
                ? "Total " +
                  money(
                    (item.price *
                      (Date.parse(dates.check_out) -
                        Date.parse(dates.check_in))) /
                      86400000,
                  )
                : !room
                  ? "No reservation fee. Meals billed separately."
                  : ""}
            </p>
            <button disabled={busy}>
              Confirm {room ? "booking" : "reservation"}
            </button>
          </article>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
function Detail({ b }) {
  return (
    <div>
      <strong>
        {b.category} #{b.number} · {b.status}
      </strong>
      <p>
        ID {b.id} · {b.name} · {b.phone} · Guests {b.guests}
      </p>
      <p>
        {b.check_in
          ? b.check_in + " → " + b.check_out + " (" + b.nights + " nights)"
          : b.date_reserved +
            " at " +
            b.time_reserved.slice(0, 5) +
            " for 2 hours"}{" "}
        · Total {money(b.total)}
      </p>
      <p>{b.requests}</p>
    </div>
  );
}

function Records({ admin }) {
  const [key, login] = useState("");
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({});
  const [inventory, setInventory] = useState({});
  const [message, notify] = useState("");
  const [filter, setFilter] = useState("all");
  const config = { headers: { "X-Admin": key } };
  async function refresh() {
    try {
      if (admin) {
        if (!key) return;
        const { recent, ...counts } = (
          await api.get("/admin/dashboard", config)
        ).data;
        setStats(counts);
        const rooms = await api.get("/rooms");
        const tables = await api.get("/tables");
        setInventory({ rooms: rooms.data, tables: tables.data });
      }
      setBookings((await api.get("/bookings", config)).data);
    } catch (e) {
      if (e.response?.status === 401) login("");
      notify(errorText(e));
    }
  }
  useEffect(() => {
    refresh();
  }, [key]);
  async function change(path, form) {
    if (
      !form &&
      !confirm(
        "Confirm " +
          (path.startsWith("bookings") ? "cancellation" : "removal") +
          "?",
      )
    )
      return;
    try {
      if (form) {
        await api.post(
          "/" + path,
          Object.fromEntries(new FormData(form)),
          config,
        );
        form.reset();
      } else await api.delete("/" + path, config);
      notify(
        form
          ? "Added successfully."
          : path.startsWith("bookings")
            ? "Booking cancelled."
            : "Removed successfully.",
      );
      await refresh();
    } catch (e) {
      notify(errorText(e));
    }
  }
  if (admin && !key)
    return (
      <section>
        <h2>Admin login</h2>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.target);
            notify("");
            login(data.get("user") + ":" + data.get("password"));
          }}
        >
          <Field name="user" label="Username" />
          <Field name="password" label="Password" type="password" />
          <button>Log in</button>
        </form>
        <p role="alert">{message}</p>
      </section>
    );
  const visible = bookings.filter((b) => filter === "all" || filter === b.kind);
  return (
    <section>
      <div className="between">
        <h2>{admin ? "Admin Dashboard" : "My Bookings"}</h2>
        {admin && (
          <button
            onClick={() => {
              login("");
              notify("");
            }}
          >
            Log out
          </button>
        )}
      </div>
      {admin && (
        <>
          <div className="row">
            {Object.entries(stats).map(([name, count]) => (
              <article className="pad" key={name}>
                {name}
                <h3>{count}</h3>
              </article>
            ))}
          </div>
          {Object.entries(inventory).map(([kind, list]) => (
            <details key={kind}>
              <summary>Manage {kind}</summary>
              {list.map((i) => (
                <p key={i.number} className="between">
                  #{i.number} {i.category} · {i.capacity} guests
                  <button onClick={() => change(kind + "/" + i.number)}>
                    Remove
                  </button>
                </p>
              ))}
              <form
                className="row"
                onSubmit={(e) => {
                  e.preventDefault();
                  change(kind, e.target);
                }}
              >
                <Field label="Number" name="number" type="number" min="1" />
                <Field label="Category" name="category" />
                <Field label="Capacity" name="capacity" type="number" min="1" />
                {kind === "rooms" && (
                  <>
                    <Field
                      label="Nightly price (₹)"
                      name="price"
                      type="number"
                      min="1"
                    />
                    <Field label="Amenities" name="amenities" />
                  </>
                )}
                <button>Add {kind.slice(0, -1)}</button>
              </form>
            </details>
          ))}
          <h3>Bookings · newest first</h3>
        </>
      )}
      <div className="row">
        {["all", "rooms", "tables"].map((f) => (
          <button
            key={f}
            className={filter === f ? "dark" : ""}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : f === "rooms" ? "Rooms" : "Restaurant"}
          </button>
        ))}
      </div>
      {message && <p role="status">{message}</p>}
      {!visible.length && <p>No bookings yet.</p>}
      {visible.map((b) => (
        <article className="pad between" key={b.id}>
          <Detail b={b} />
          {b.status === "Confirmed" && (
            <button onClick={() => change("bookings/" + b.id)}>Cancel</button>
          )}
        </article>
      ))}
    </section>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
