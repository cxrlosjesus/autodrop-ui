from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db
from scoring import compute_score, score_label, score_emoji

router = APIRouter(prefix="/deals", tags=["deals"])


@router.get("/top")
def top_deals(limit: int = 10, db: Session = Depends(get_db)):
    sql = text("""
        SELECT
            l.listing_id,
            l.title,
            l.brand,
            l.model,
            l.year,
            l.price_usd,
            l.mileage_km,
            l.condition,
            l.location_city,
            l.source_site,
            l.source_url,
            l.days_on_market,
            m.avg_price     AS market_avg_price,
            m.total_listings AS market_total,
            ROUND(((l.price_usd - m.avg_price) / NULLIF(m.avg_price, 0) * 100)::numeric, 1)
                            AS vs_market_pct,
            ROUND((l.price_usd - m.avg_price)::numeric, 0)
                            AS vs_market_abs
        FROM public_silver.silver_listings l
        INNER JOIN public_gold.gold_market_summary m
            ON l.brand = m.brand AND l.model = m.model AND l.year = m.year
        WHERE
            l.is_active = TRUE
            AND l.price_usd IS NOT NULL
            AND m.total_listings >= 3
            AND l.price_usd < m.avg_price
        ORDER BY ((l.price_usd - m.avg_price) / NULLIF(m.avg_price, 0)) ASC
        LIMIT :limit
    """)
    rows = db.execute(sql, {"limit": limit}).fetchall()

    result = []
    for row in rows:
        d = dict(row._mapping)
        d["score"] = compute_score(d["price_usd"], d["market_avg_price"], d["mileage_km"], d["year"])
        d["score_label"] = score_label(d["score"])
        d["score_emoji"] = score_emoji(d["score"])
        result.append(d)

    return result


@router.get("/deal-of-day")
def deal_of_day(db: Session = Depends(get_db)):
    deals = top_deals(limit=1, db=db)
    return deals[0] if deals else None
