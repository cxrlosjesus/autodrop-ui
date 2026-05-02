from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db

router = APIRouter(prefix="/insights", tags=["insights"])


def _search_url(brand: str, model: str, year: int | None = None) -> str:
    url = f"/?brand={brand}&model={model}"
    if year:
        url += f"&year={year}"
    return url


def _ganga_insight(row) -> dict:
    d = dict(row._mapping)
    pct = abs(float(d["vs_market_pct"]))
    savings = int(abs(d["vs_market_abs"]))
    return {
        "type": "ganga",
        "emoji": "🔥",
        "hook": f"Hay un {d['brand']} {d['model']} {d['year']} a {pct:.0f}% menos que el mercado",
        "subtext": f"Precio: ${int(d['price_usd']):,} · Promedio mercado: ${int(d['avg_price']):,}",
        "stat": f"-{pct:.0f}% (ahorras ~${savings:,})",
        "stat_color": "green",
        "cta": "Ver esta ganga →",
        "link": _search_url(d["brand"], d["model"], d["year"]),
    }


def _dormido_insight(row) -> dict:
    d = dict(row._mapping)
    days = int(d["days_on_market"])
    return {
        "type": "mystery",
        "emoji": "🤔",
        "hook": f"Este {d['brand']} {d['model']} lleva {days} días sin venderse",
        "subtext": f"Precio: ${int(d['price_usd']):,} · ¿Estará sobrepreciado?",
        "stat": f"{days} días en el mercado",
        "stat_color": "amber",
        "cta": "Ver por qué →",
        "link": _search_url(d["brand"], d["model"], d["year"]),
    }


def _popular_insight(row) -> dict:
    d = dict(row._mapping)
    count = int(d["count"])
    return {
        "type": "popular",
        "emoji": "📈",
        "hook": f"El {d['brand']} {d['model']} es el más buscado en Panamá ahora",
        "subtext": f"{count} anuncios activos · Precio promedio: ${int(d['avg_price']):,}",
        "stat": f"{count} en venta",
        "stat_color": "blue",
        "cta": f"Ver los {count} anuncios →",
        "link": _search_url(d["brand"], d["model"]),
    }


def _caro_insight(row) -> dict:
    d = dict(row._mapping)
    pct = float(d["vs_market_pct"])
    return {
        "type": "overpriced",
        "emoji": "👀",
        "hook": f"Un {d['brand']} {d['model']} {d['year']} está a +{pct:.0f}% sobre el mercado",
        "subtext": f"Precio: ${int(d['price_usd']):,} · Promedio mercado: ${int(d['avg_price']):,}",
        "stat": f"+{pct:.0f}% sobre mercado",
        "stat_color": "red",
        "cta": "¿Sabrá algo que nosotros no? →",
        "link": _search_url(d["brand"], d["model"], d["year"]),
    }


@router.get("/daily")
def daily_insights(db: Session = Depends(get_db)):
    insights = []

    # 1. Mayor ganga del día (más % bajo del mercado, mín 3 anuncios en mercado)
    row = db.execute(text("""
        SELECT l.brand, l.model, l.year, l.price_usd,
               m.avg_price,
               ROUND(((l.price_usd - m.avg_price) / NULLIF(m.avg_price, 0) * 100)::numeric, 1) AS vs_market_pct,
               ROUND((l.price_usd - m.avg_price)::numeric, 0) AS vs_market_abs
        FROM public_silver.silver_listings l
        INNER JOIN public_gold.gold_market_summary m
            ON l.brand = m.brand AND l.model = m.model AND l.year = m.year
        WHERE l.is_active = TRUE
          AND l.price_usd IS NOT NULL
          AND m.total_listings >= 3
          AND l.price_usd < m.avg_price * 0.6
        ORDER BY (l.price_usd / NULLIF(m.avg_price, 0)) ASC
        LIMIT 1
    """)).fetchone()
    if row:
        insights.append(_ganga_insight(row))

    # 2. El carro que más tiempo lleva en el mercado (mínimo 20 días)
    row = db.execute(text("""
        SELECT brand, model, year, price_usd, days_on_market
        FROM public_silver.silver_listings
        WHERE is_active = TRUE
          AND days_on_market IS NOT NULL
          AND days_on_market >= 20
          AND price_usd IS NOT NULL
        ORDER BY days_on_market DESC
        LIMIT 1
    """)).fetchone()
    if row:
        insights.append(_dormido_insight(row))

    # 3. Modelo con más anuncios activos (el más "popular" / buscado)
    row = db.execute(text("""
        SELECT brand, model,
               COUNT(*) AS count,
               ROUND(AVG(price_usd)) AS avg_price
        FROM public_silver.silver_listings
        WHERE is_active = TRUE AND price_usd IS NOT NULL
          AND brand IS NOT NULL AND model IS NOT NULL
        GROUP BY brand, model
        ORDER BY count DESC
        LIMIT 1
    """)).fetchone()
    if row:
        insights.append(_popular_insight(row))

    # Fallback: si no tenemos 3, agregar el más sobrepreciado
    if len(insights) < 3:
        row = db.execute(text("""
            SELECT l.brand, l.model, l.year, l.price_usd, m.avg_price,
                   ROUND(((l.price_usd - m.avg_price) / NULLIF(m.avg_price, 0) * 100)::numeric, 1) AS vs_market_pct
            FROM public_silver.silver_listings l
            INNER JOIN public_gold.gold_market_summary m
                ON l.brand = m.brand AND l.model = m.model AND l.year = m.year
            WHERE l.is_active = TRUE
              AND l.price_usd IS NOT NULL
              AND m.total_listings >= 3
              AND l.price_usd > m.avg_price * 1.3
            ORDER BY (l.price_usd / NULLIF(m.avg_price, 0)) DESC
            LIMIT 1
        """)).fetchone()
        if row:
            insights.append(_caro_insight(row))

    return insights
