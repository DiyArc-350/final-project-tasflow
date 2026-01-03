"""
Timezone utility for Jakarta time (Asia/Jakarta / WIB)
"""
from datetime import datetime
from zoneinfo import ZoneInfo

# Jakarta timezone (WIB - Waktu Indonesia Barat)
JAKARTA_TZ = ZoneInfo("Asia/Jakarta")

def now_jakarta():
    """Get current time in Jakarta timezone"""
    return datetime.now(JAKARTA_TZ)

def utc_to_jakarta(dt: datetime):
    """Convert UTC datetime to Jakarta timezone"""
    if dt.tzinfo is None:
        # Assume UTC if no timezone info
        dt = dt.replace(tzinfo=ZoneInfo("UTC"))
    return dt.astimezone(JAKARTA_TZ)
