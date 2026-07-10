import httpx

NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse"


async def reverse_geocode(latitude: float, longitude: float) -> str | None:
    """Convert lat/lng into a human-readable address using OpenStreetMap Nominatim."""
    params = {
        "lat": latitude,
        "lon": longitude,
        "format": "json",
    }
    headers = {
        "User-Agent": "LifeLinkAI/1.0 (hackathon project)"
    }

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(NOMINATIM_URL, params=params, headers=headers)
            response.raise_for_status()
            data = response.json()
            return data.get("display_name")
    except Exception:
        return None