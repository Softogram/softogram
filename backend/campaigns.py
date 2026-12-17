"""Campaign links: an anonymous count of visits, for the admin analytics tab.

The address on a paid advert (for now /spicecraft/instagram-post-boost) is one small static
page that forwards a phone to its store. Just before it does, it sends one beacon here, which
adds a row to campaign_hits. Nothing that identifies a visitor is stored: no IP address, no
cookie, no user agent. The user agent is read once, to ignore crawlers and to name the device
kind, and is then forgotten.
"""
import os
import re
from datetime import datetime, timedelta, timezone
from typing import Awaitable, Callable

from fastapi import APIRouter, HTTPException, Query, Request, Response
from sqlalchemy import func, select

from database import AsyncSessionLocal
from models import CampaignHit

# The same crawlers storeFor.js and the static page leave alone.
_CRAWLER = re.compile(r"bot|crawl|spider|slurp|lighthouse|inspectiontool|mediapartners|googleother", re.I)
STORES = ("appStore", "googlePlay", "none")
_CAMPAIGN = r"^[a-z0-9_]{1,40}$"


def device_of(user_agent: str) -> str:
    if re.search(r"iPhone|iPad|iPod", user_agent):
        return "ios"
    if "Android" in user_agent:
        return "android"
    return "other"


def build_router(*, client_key: Callable[[Request], str], limiter, strict_limiter) -> APIRouter:
    router = APIRouter()

    @router.post("/campaign-hit", status_code=204)
    async def campaign_hit(
        request: Request,
        c: str = Query(..., pattern=_CAMPAIGN),
        s: str = Query(...),
    ):
        if s not in STORES:
            raise HTTPException(status_code=422, detail="unknown store")
        strict = os.getenv("ALLOW_E2E_CLIENT_ID") == "1" and request.headers.get("x-e2e-strict-limit") == "1"
        if not (strict_limiter if strict else limiter).allow(f"campaign:{client_key(request)}"):
            raise HTTPException(status_code=429, detail="Too many requests.")
        user_agent = request.headers.get("user-agent", "")
        if _CRAWLER.search(user_agent):
            return Response(status_code=204)
        async with AsyncSessionLocal() as session:
            session.add(CampaignHit(campaign=c, store=s, device=device_of(user_agent)))
            await session.commit()
        return Response(status_code=204)

    return router


async def summary(days: int = 30) -> dict:
    """Visits in the last `days` days, for the admin analytics tab."""
    since = datetime.now(timezone.utc) - timedelta(days=days)
    async with AsyncSessionLocal() as session:
        day = func.date_trunc("day", CampaignHit.created_at).label("day")
        by_day = (
            await session.execute(
                select(day, CampaignHit.campaign, func.count())
                .where(CampaignHit.created_at >= since)
                .group_by(day, CampaignHit.campaign)
                .order_by(day)
            )
        ).all()
        by_store = (
            await session.execute(
                select(CampaignHit.campaign, CampaignHit.store, CampaignHit.device, func.count())
                .where(CampaignHit.created_at >= since)
                .group_by(CampaignHit.campaign, CampaignHit.store, CampaignHit.device)
            )
        ).all()
    return {
        "days": days,
        "total": sum(n for *_, n in by_store),
        "byDay": [{"date": d.date().isoformat(), "campaign": c, "count": n} for d, c, n in by_day],
        "byStoreAndDevice": [
            {"campaign": c, "store": s, "device": dev, "count": n} for c, s, dev, n in by_store
        ],
    }
