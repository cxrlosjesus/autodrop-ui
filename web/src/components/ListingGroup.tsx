"use client"

import { useState } from "react"
import { ScoreBadge } from "./ScoreBadge"

interface Listing {
  listing_id: string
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
}

// Abreviaciones fijas para ciudades largas de Panamá
const CITY_ABBR: Record<string, string> = {
  "ciudad de panamá":  "Cdad. Panamá",
  "ciudad de panama":  "Cdad. Panamá",
  "vía transistmica":  "Vía Trans.",
  "via transistmica":  "Vía Trans.",
  "vía transístmica":  "Vía Trans.",
  "via transísmica":   "Vía Trans.",
  "vía transistmíca":  "Vía Trans.",
  "costa del este":    "Costa del Este",
  "coco del mar":      "Coco del Mar",
  "san miguelito":     "San Miguelito",
  "bella vista":       "Bella Vista",
  "el cangrejo":       "El Cangrejo",
  "marbella":          "Marbella",
}

function shortCity(city: string): string {
  return CITY_ABBR[city.toLowerCase()] ?? city
}

// ↓ verde = bajo mercado, = gris = igual, ↑ rojo = sobre mercado
function VsPct({ pct }: { pct: number | null }) {
  if (pct === null) return null
  const isFlat = Math.abs(pct) < 0.5
  if (isFlat) return <span className="text-xs text-gray-400 shrink-0">=</span>
  const isGood = pct < 0
  return (
    <span className={`text-xs font-bold shrink-0 ${isGood ? "text-green-600" : "text-red-500"}`}>
      {isGood ? "↓" : "↑"} {isGood ? "" : "+"}{pct.toFixed(1)}%
    </span>
  )
}

const SOURCE_STYLES: Record<string, string> = {
  encuentra24: "bg-blue-50 text-blue-600 border-blue-200",
  carspot:     "bg-green-50 text-green-700 border-green-200",
  automarket:  "bg-purple-50 text-purple-700 border-purple-200",
  champion:    "bg-teal-50 text-teal-700 border-teal-200",
}

function SourceDot({ site }: { site: string }) {
  const style = SOURCE_STYLES[site.toLowerCase()] ?? "bg-gray-100 text-gray-500 border-gray-200"
  return (
    <span className={`text-[9px] font-bold border rounded px-1 py-0.5 shrink-0 ${style}`}>
      {site.slice(0, 3).toUpperCase()}
    </span>
  )
}

function accentBorder(pct: number | null): string {
  if (pct === null) return "border-l-gray-200"
  if (pct < -5)  return "border-l-green-400"
  if (pct <= 5)  return "border-l-yellow-400"
  return "border-l-red-400"
}

export function ListingGroup({ listings }: { listings: Listing[] }) {
  const [expanded, setExpanded] = useState(true)
  const sorted = [...listings].sort((a, b) => a.price_usd - b.price_usd)
  const best = sorted[0]

  const bestScore = listings.reduce<number | null>(
    (b, l) => (l.score !== null && (b === null || l.score > b) ? l.score : b),
    null
  )
  const minPrice = sorted[0].price_usd
  const maxPrice = sorted[sorted.length - 1].price_usd
  const borderClass = accentBorder(best.vs_market_pct)

  return (
    <div className={`bg-white rounded-xl border border-gray-200 border-l-4 ${borderClass} shadow-card hover:shadow-card-hover transition-shadow overflow-hidden`}>

      {/* Header del modelo */}
      <button
        className="w-full text-left p-4 flex items-start justify-between gap-3"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-gray-900 text-base leading-tight">
              {best.brand} {best.model}
            </h3>
            <span className="text-sm font-medium text-gray-400">{best.year}</span>
            {listings.length > 1 && (
              <span className="text-[11px] bg-brand-light text-brand font-semibold px-2 py-0.5 rounded-full">
                {listings.length} anuncios
              </span>
            )}
          </div>

          {best.market_avg_price != null && (
            <p className="text-xs text-gray-400 mt-1">
              Prom. mercado:{" "}
              <span className="font-medium text-gray-500">
                ${best.market_avg_price.toLocaleString()}
              </span>
            </p>
          )}

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-xl font-extrabold text-gray-900">
              ${minPrice.toLocaleString()}
            </span>
            {listings.length > 1 && maxPrice !== minPrice && (
              <span className="text-sm text-gray-400 font-medium">
                · ${maxPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <ScoreBadge score={bestScore} size="md" />
          <span className="text-gray-300 text-xs select-none">{expanded ? "▲" : "▼"}</span>
        </div>
      </button>

      {/* Filas de anuncios */}
      {expanded && (
        <div className="border-t border-gray-100 divide-y divide-gray-50">
          {sorted.map((l, i) => {
            const isBest = i === 0 && listings.length > 1
            return (
              <div
                key={l.listing_id}
                className={`px-3 py-2 flex items-center gap-2 ${isBest ? "bg-green-50/50" : ""}`}
              >
                {/* Badge "Mejor" o dot */}
                <div className="w-8 shrink-0 flex items-center justify-center">
                  {isBest
                    ? <span className="w-2 h-2 rounded-full bg-green-400 shrink-0" title="Mejor precio" />
                    : <span className="w-2 h-2 rounded-full bg-gray-200 shrink-0" />
                  }
                </div>

                {/* Precio */}
                <span className="font-bold text-gray-900 text-sm shrink-0 min-w-[64px]">
                  ${l.price_usd.toLocaleString()}
                </span>

                {/* Km */}
                {l.mileage_km != null && (
                  <span className="text-gray-400 text-xs shrink-0 hidden sm:inline">
                    {l.mileage_km.toLocaleString()} km
                  </span>
                )}

                {/* Ciudad abreviada */}
                <span
                  className="text-gray-500 text-xs flex-1 min-w-0 truncate"
                  title={l.location_city ?? undefined}
                >
                  {l.location_city ? shortCity(l.location_city) : ""}
                </span>

                {/* Fuente */}
                <SourceDot site={l.source_site} />

                {/* % vs mercado */}
                <div className="w-14 text-right shrink-0">
                  <VsPct pct={l.vs_market_pct} />
                </div>

                {/* CTA */}
                <a
                  href={l.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="shrink-0 text-[11px] text-white font-semibold bg-brand rounded-md px-2 py-1 hover:bg-brand-dark transition-colors"
                >
                  Ver
                </a>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
