"""API v1 router — aggregates all endpoint routers."""
from fastapi import APIRouter
from app.api.v1.endpoints.coffees import router as coffees_router

api_router = APIRouter()
api_router.include_router(coffees_router)
