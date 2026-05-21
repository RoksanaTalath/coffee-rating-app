"""
Simple in-memory rate limiter middleware.
Limits requests per IP address using a sliding window.
For production, swap with Redis-backed rate limiting (e.g. slowapi).
"""

import time
from collections import defaultdict, deque
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import settings


class RateLimiterMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        # {ip: deque of timestamps}
        self._requests: dict = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        # Skip rate limiting for docs and health
        if request.url.path in ("/health", "/", f"{settings.API_V1_STR}/docs", f"{settings.API_V1_STR}/redoc"):
            return await call_next(request)

        ip = request.client.host if request.client else "unknown"
        now = time.time()
        window = settings.RATE_LIMIT_WINDOW_SECONDS
        max_requests = settings.RATE_LIMIT_REQUESTS

        # Remove timestamps outside the current window
        timestamps = self._requests[ip]
        while timestamps and timestamps[0] < now - window:
            timestamps.popleft()

        if len(timestamps) >= max_requests:
            return JSONResponse(
                status_code=429,
                content={
                    "detail": f"Rate limit exceeded. Max {max_requests} requests per {window}s.",
                    "retry_after": window,
                },
                headers={"Retry-After": str(window)},
            )

        timestamps.append(now)
        return await call_next(request)
