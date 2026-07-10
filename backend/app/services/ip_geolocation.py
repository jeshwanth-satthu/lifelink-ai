import httpx

IP_API_URL = "http://ip-api.com/json/{ip}"


async def get_location_from_ip(ip_address: str) -> dict:
    """
    Resolve an IP address to approximate lat/lng using ip-api.com (free, no key).
    Falls back to (0.0, 0.0) if lookup fails or IP is local/private.
    """
    if ip_address in ("127.0.0.1", "localhost", "::1") or ip_address.startswith("192.168.") or ip_address.startswith("10."):
        return {"latitude": 0.0, "longitude": 0.0, "resolved": False}

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(IP_API_URL.format(ip=ip_address))
            data = response.json()

            if data.get("status") == "success":
                return {
                    "latitude": data.get("lat"),
                    "longitude": data.get("lon"),
                    "resolved": True,
                }
    except Exception:
        pass

    return {"latitude": 0.0, "longitude": 0.0, "resolved": False}


def get_client_ip(request) -> str:
    """Extract the real client IP, accounting for reverse proxies (e.g. Render)."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "127.0.0.1"