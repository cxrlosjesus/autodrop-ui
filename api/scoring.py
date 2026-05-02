from typing import Optional


def compute_score(
    price_usd: float,
    market_avg_price: Optional[float],
    mileage_km: Optional[float],
    year: Optional[int],
    current_year: int = 2026,
) -> Optional[float]:
    if not market_avg_price or market_avg_price <= 0:
        return None

    # precio_relativo: negativo = barato (bueno), positivo = caro (malo)
    precio_rel = (price_usd - market_avg_price) / market_avg_price
    precio_rel_norm = max(0.0, min(1.0, (precio_rel + 0.5)))  # 0=muy barato, 1=muy caro

    # km_relativo: 0 = sin km, 1 = 300k+ km
    km_norm = min(1.0, (mileage_km or 0) / 300_000)

    # edad_relativa: 0 = nuevo, 1 = 20+ años
    age = current_year - (year or current_year)
    age_norm = min(1.0, age / 20)

    raw = 100 - (precio_rel_norm * 50) - (km_norm * 30) - (age_norm * 20)
    return round(max(0.0, min(10.0, raw / 10)), 1)


def score_label(score: Optional[float]) -> str:
    if score is None:
        return "Sin datos"
    if score >= 9.0:
        return "Compra inteligente"
    if score >= 7.0:
        return "Precio justo"
    return "Sobrevalorado"


def score_emoji(score: Optional[float]) -> str:
    if score is None:
        return "❓"
    if score >= 9.0:
        return "🔥"
    if score >= 7.0:
        return "👍"
    return "⚠️"
