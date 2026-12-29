"""Run against fresh servers. No browser window required."""
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from unittest.mock import patch
import launch


def api(path, data=None, method=None, admin=False, expected=200):
    headers = {"Content-Type": "application/json", "X-Guest": "test"}
    if admin:
        headers["X-Admin"] = "admin:honey123"
    request = Request("http://127.0.0.1:8000/" + path,
                      json.dumps(data).encode() if data else None, headers, method=method)
    try:
        with urlopen(request) as response:
            assert response.status == expected
            return json.load(response)
    except HTTPError as exc:
        body = exc.read()
        assert exc.code == expected, body


def check(url):
    assert urlopen(url + "/src/main.jsx").read()
    for kind, number, dates in [
        ("room", 101, dict(check_in="2099-01-01", check_out="2099-01-03")),
        ("table", 1, dict(date_reserved="2099-01-01", time_reserved="18:00"))
    ]:
        data = dict(number=number, name="Test", guests=2, phone="1234567890", **dates)
        path = "bookings/" + kind
        result = api(path, data)
        assert result["total"] == (4998 if kind == "room" else 0)
        if kind == "room":
            data["check_in"] = "2099-01-02"
        else:
            data["time_reserved"] = "19:30"
        api(path, data, expected=400)
        api("bookings/" + result["id"], method="DELETE")
        api(path, data)
        item = dict(number=99, category="Test", capacity=3)
        if kind == "room":
            item.update(price=500, amenities="AC")
        api(kind+"s", item, admin=True)
        api(kind+"s/99", method="DELETE", admin=True)
    assert len(api("bookings")) == 4
    api("admin/dashboard", expected=401)
    assert len(api("admin/dashboard", admin=True)["recent"]) == 4
    print("Smoke checks passed")
    raise KeyboardInterrupt


if __name__ == "__main__":
    with patch("webbrowser.open", check):
        launch.main()
    launch.check_setup()


