import { ScoreBadge } from "./ScoreBadge"
import { MarketBadge } from "./MarketBadge"
import { CarImage } from "./CarImage"

interface Listing {
  listing_id: string
  title: string
  brand: string
  model: string
  year: number
  price_usd: number
  mileage_km: number | null
  condition: string | null
  location_city: string | null
  source_site: string
  source_url: string
  days_on_market: number | null
  market_avg_price: number | null
  vs_market_pct: number | null
  vs_market_abs: number | null
  score: number | null
  score_label: string
}

const SOURCE_STYLES: Record<string, string> = {
  encuentra24: "bg-blue-50 text-blue-700 border-blue-200",
  carspot:     "bg-green-50 text-green-700 border-green-200",
  automarket:  "bg-purple-50 text-purple-700 border-purple-200",
  champion:    "bg-teal-50 text-teal-700 border-teal-200",
}

function SourceBadge({ site }: { site: string }) {
  const style = SOURCE_STYLES[site.toLowerCase()] ?? "bg-gray-100 text-gray-600 border-gray-200"
  return (
    <span className={`inline-flex items-center text-[10px] font-semibold border rounded-full px-1.5 py-0.5 ${style}`}>
      {site}
    </span>
  )
}

function DaysOnMarket({ days }: { days: number }) {
  if (days === 0) return (
    <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-medium">
      Nuevo hoy
    </span>
  )
  if (days >= 30) return (
    <span className="text-xs bg-orange-50 text-orange-700 border border-orange-200 px-2 py-0.5 rounded-full font-medium">
      {days}d en venta
    </span>
  )
  return (
    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
      {days}d publicado
    </span>
  )
}

function borderByMarket(pct: number | null): string {
  if (pct === null) return "border-l-4 border-l-gray-200"
  if (pct < -5)  return "border-l-4 border-l-green-400"
  if (pct <= 5)  return "border-l-4 border-l-yellow-400"
  return "border-l-4 border-l-red-400"
}

export function ListingCard({ listing: l }: { listing: Listing }) {
  const isSuspicious = l.vs_market_pct !== null && l.vs_market_pct <= -40
  const accentBorder = borderByMarket(l.vs_market_pct)

  return (
    <div className={`bg-white rounded-xl border border-gray-200 ${accentBorder} shadow-card hover:shadow-card-hover transition-shadow flex flex-col gap-0 overflow-hidden`}>

      <CarImage brand={l.brand} model={l.model} className="w-full h-36" />

      {isSuspicious && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
          <span className="text-amber-700 text-xs font-semibold">⚠️ Precio muy bajo — verifica el estado del vehículo</span>
        </div>
      )}

      <div className="p-4 flex flex-col gap-3 flex-1">

        {/* Título + score */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">
              {l.title || `${l.brand} ${l.model} ${l.year}`}
            </h3>
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              {l.location_city && (
                <span
                  className="text-xs text-gray-400 flex items-center gap-0.5 max-w-[120px] truncate"
                  title={l.location_city}
                >
                  <span>📍</span>
                  <span className="truncate">{l.location_city}</span>
                </span>
              )}
              <SourceBadge site={l.source_site} />
            </div>
          </div>
          <ScoreBadge score={l.score} size="md" />
        </div>

        {/* Precio principal */}
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-3xl font-black text-gray-900 leading-none">
              ${l.price_usd.toLocaleString()}
            </p>
            {l.market_avg_price != null && (
              <p className="text-xs text-gray-400 mt-1">
                Prom. mercado: ${l.market_avg_price.toLocaleString()}
              </p>
            )}
          </div>
          <MarketBadge vsMarketPct={l.vs_market_pct} vsMarketAbs={l.vs_market_abs} />
        </div>

        {/* Chips de specs */}
        <div className="flex flex-wrap gap-1.5">
          {l.mileage_km != null && (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex items-center gap-1">
              <span>🛣️</span> {l.mileage_km.toLocaleString()} km
            </span>
          )}
          {l.condition && (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {l.condition}
            </span>
          )}
          {l.days_on_market != null && <DaysOnMarket days={l.days_on_market} />}
        </div>

      </div>

      {/* CTA */}
      <div className="px-4 pb-4">
        <a
          href={l.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center text-xs text-white font-semibold bg-brand rounded-lg py-2 hover:bg-brand-dark transition-colors"
        >
          Ver anuncio →
        </a>
      </div>
    </div>
  )
}
