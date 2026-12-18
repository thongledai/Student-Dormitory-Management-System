"""Current inventory and historical check-ins are separate measurements."""
from datetime import date

from backend.services.security import require


def overview(db, params):
    today = date.today()
    value = params.get("year", str(today.year))
    require(isinstance(value, str) and value.isascii() and value.isdigit()
            and len(value) == 4 and 1000 <= int(value) <= today.year, "Invalid year")
    year = int(value)
    monthly = [0] * 12
    for row in db.arrivals(year):
        monthly[int(row["month_key"]) - 1] = row["arrivals"]
    return {
        "rooms": db.room_totals(),
        "year": year,
        "arrivals": monthly[:today.month] if year == today.year else monthly,
        "recent": db.read("students", None, limit=5),
    }
