from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from database import get_db

router = APIRouter(prefix="/market", tags=["market"])


@router.get("/brands")
def get_brands(db: Session = Depends(get_db)):
    sql = text("""
        SELECT brand, COUNT(*) as count
        FROM public_silver.silver_listings
        WHERE is_active = TRUE AND brand IS NOT NULL
        GROUP BY brand ORDER BY count DESC
    """)
    return [dict(r._mapping) for r in db.execute(sql).fetchall()]


@router.get("/models/{brand}")
def get_models(brand: str, db: Session = Depends(get_db)):
    sql = text("""
        SELECT model, MIN(year) as min_year, MAX(year) as max_year, COUNT(*) as count
        FROM public_silver.silver_listings
        WHERE is_active = TRUE AND brand ILIKE :brand AND model IS NOT NULL
        GROUP BY model ORDER BY count DESC
    """)
    return [dict(r._mapping) for r in db.execute(sql, {"brand": brand}).fetchall()]


@router.get("/summary/{brand}/{model}/{year}")
def get_market_summary(brand: str, model: str, year: int, db: Session = Depends(get_db)):
    sql = text("""
        SELECT * FROM public_gold.gold_market_summary
        WHERE brand ILIKE :brand AND model ILIKE :model AND year = :year
        LIMIT 1
    """)
    row = db.execute(sql, {"brand": brand, "model": model, "year": year}).fetchone()
    if not row:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Sin datos de mercado para esta combinación")
    return dict(row._mapping)


@router.get("/price-distribution")
def price_distribution(
    brand: str,
    model: str,
    year: Optional[int] = None,
    db: Session = Depends(get_db),
):
    where = "WHERE is_active = TRUE AND price_usd IS NOT NULL AND brand ILIKE :brand AND model ILIKE :model"
    params: dict = {"brand": brand, "model": f"%{model}%"}
    if year:
        where += " AND year = :year"
        params["year"] = year
    sql = text(f"SELECT price_usd FROM public_silver.silver_listings {where} ORDER BY price_usd")
    prices = [float(r[0]) for r in db.execute(sql, params).fetchall()]
    return {"prices": prices, "count": len(prices)}


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    sql = text("""
        SELECT
            COUNT(*)                            AS total_listings,
            COUNT(DISTINCT brand)               AS total_brands,
            COUNT(DISTINCT source_site)         AS total_sites,
            ROUND(AVG(price_usd)::numeric, 0)   AS avg_price,
            MIN(price_usd)                      AS min_price,
            MAX(price_usd)                      AS max_price,
            MAX(last_seen_at)                   AS last_updated
        FROM public_silver.silver_listings
        WHERE is_active = TRUE AND price_usd IS NOT NULL
    """)
    return dict(db.execute(sql).fetchone()._mapping)
