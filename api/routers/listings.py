from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from database import get_db
from scoring import compute_score, score_label, score_emoji

router = APIRouter(prefix="/listings", tags=["listings"])

_BASE_QUERY = """
    SELECT * FROM (
        SELECT DISTINCT ON (COALESCE(l.dedup_hash, l.source_url))
            l.listing_id,
            l.title,
            l.brand,
            l.model,
            l.year,
            l.price_usd,
            l.mileage_km,
            l.condition,
            l.transmission,
            l.fuel_type,
            l.body_type,
            l.color,
            l.location_city,
            l.source_site,
            l.source_url,
            l.days_on_market,
            l.first_seen_at,
            m.avg_price        AS market_avg_price,
            m.median_price     AS market_median_price,
            m.min_price        AS market_min_price,
            m.max_price        AS market_max_price,
            m.total_listings   AS market_total,
            ROUND(((l.price_usd - m.avg_price) / NULLIF(m.avg_price, 0) * 100)::numeric, 1)
                               AS vs_market_pct,
            ROUND((l.price_usd - m.avg_price)::numeric, 0)
                               AS vs_market_abs
        FROM public_silver.silver_listings l
        LEFT JOIN public_gold.gold_market_summary m
            ON l.brand = m.brand AND l.model = m.model AND l.year = m.year
        WHERE l.is_active = TRUE AND l.price_usd IS NOT NULL
        ORDER BY COALESCE(l.dedup_hash, l.source_url), l.first_seen_at DESC
    ) deduped
    WHERE 1=1
"""


def _enrich(row) -> dict:
    d = dict(row._mapping)
    d["score"] = compute_score(
        float(d["price_usd"]),
        float(d["market_avg_price"]) if d["market_avg_price"] is not None else None,
        float(d["mileage_km"]) if d["mileage_km"] is not None else None,
        d["year"],
    )
    d["score_label"] = score_label(d["score"])
    d["score_emoji"] = score_emoji(d["score"])
    return d


@router.get("")
def list_listings(
    brand: Optional[str] = None,
    model: Optional[str] = None,
    year: Optional[str] = None,
    condition: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    max_km: Optional[int] = None,
    source: Optional[str] = None,
    sort: str = Query("score", enum=["score", "price_asc", "price_desc", "newest", "vs_market"]),
    limit: int = Query(40, le=100),
    offset: int = 0,
    db: Session = Depends(get_db),
):
    where = []
    params = {}

    if source:
        sources = [s.strip() for s in source.split(",") if s.strip()]
        if sources:
            placeholders = ",".join(f":source_{i}" for i in range(len(sources)))
            where.append(f"source_site IN ({placeholders})")
            for i, s in enumerate(sources):
                params[f"source_{i}"] = s

    if brand:
        where.append("brand ILIKE :brand")
        params["brand"] = brand
    if model:
        where.append("model ILIKE :model")
        params["model"] = f"%{model}%"
    if year and year.strip():
        where.append("year = :year")
        params["year"] = int(year)
    if condition:
        where.append("condition ILIKE :condition")
        params["condition"] = condition
    if min_price:
        where.append("price_usd >= :min_price")
        params["min_price"] = min_price
    if max_price:
        where.append("price_usd <= :max_price")
        params["max_price"] = max_price
    if max_km:
        where.append("mileage_km <= :max_km")
        params["max_km"] = max_km

    where_clause = (" AND " + " AND ".join(where)) if where else ""

    order_map = {
        "price_asc": "l.price_usd ASC",
        "price_desc": "l.price_usd DESC",
        "newest": "l.first_seen_at DESC",
        "vs_market": "vs_market_pct ASC NULLS LAST",
        "score": "vs_market_pct ASC NULLS LAST",
    }
    order = order_map[sort]

    params["limit"] = limit
    params["offset"] = offset

    sql = text(f"{_BASE_QUERY}{where_clause} ORDER BY {order} LIMIT :limit OFFSET :offset")
    rows = db.execute(sql, params).fetchall()

    total_sql = text(f"SELECT COUNT(DISTINCT COALESCE(l.dedup_hash, l.source_url)) FROM public_silver.silver_listings l WHERE l.is_active = TRUE AND l.price_usd IS NOT NULL{where_clause}")
    total = db.execute(total_sql, {k: v for k, v in params.items() if k not in ("limit", "offset")}).scalar()

    return {"total": total, "items": [_enrich(r) for r in rows]}


@router.get("/{listing_id}")
def get_listing(listing_id: str, db: Session = Depends(get_db)):
    sql = text(f"{_BASE_QUERY} AND l.listing_id = :id")
    row = db.execute(sql, {"id": listing_id}).fetchone()
    if not row:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Listing no encontrado")
    return _enrich(row)
