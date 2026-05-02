import { Suspense } from "react"
import { ListingCard } from "@/components/ListingCard"
import { ListingGroup } from "@/components/ListingGroup"
import { SortSelect } from "@/components/SortSelect"
import { PriceHistogram } from "@/components/PriceHistogram"
import { InsightCard } from "@/components/InsightCard"
import { SourceFilter } from "@/components/SourceFilter"

const API = process.env.NEXT_PUBLIC_API_URL

async function getTopDeals() {
  const res = await fetch(`${API}/deals/top?limit=10`, { next: { revalidate: 3600 } })
  if (!res.ok) return []
  return res.json()
}

async function getStats() {
  const res = await fetch(`${API}/market/stats`, { next: { revalidate: 3600 } })
  if (!res.ok) return null
  return res.json()
}

async function getDailyInsights() {
  const res = await fetch(`${API}/insights/daily`, { next: { revalidate: 43200 } })
  if (!res.ok) return []
  return res.json()
}

async function getPriceDistribution(brand: string, model: string, year?: string) {
  const params = new URLSearchParams({ brand, model })
  if (year) params.set("year", year)
  const res = await fetch(`${API}/market/price-distribution?${params}`, { next: { revalidate: 3600 } })
  if (!res.ok) return null
  return res.json()
}

async function getListings(searchParams: Record<string, string>) {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(searchParams)) {
    if (v) params.set(k, v)
  }
  params.set("limit", "40")
  const res = await fetch(`${API}/listings?${params}`, { next: { revalidate: 1800 } })
  if (!res.ok) return { total: 0, items: [] }
  return res.json()
}

function formatLastUpdated(iso: string | null | undefined): string {
  if (!iso) return "—"
  const date = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffH = Math.floor(diffMs / 3_600_000)
  if (diffH < 1) return "hace menos de 1 hora"
  if (diffH < 24) return `hace ${diffH}h`
  const diffD = Math.floor(diffH / 24)
  return `hace ${diffD} día${diffD > 1 ? "s" : ""}`
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string | number | undefined }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-card p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-brand-light flex items-center justify-center text-xl shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xl font-extrabold text-gray-900 leading-tight">{value ?? "—"}</p>
        <p className="text-xs text-gray-400 mt-0.5">{label}</p>
      </div>
    </div>
  )
}

const inputCls = "border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:bg-white transition-colors"

export default async function HomePage({
  searchParams,
}: {
  searchParams: Record<string, string>
}) {
  const hasFilters = !!(
    searchParams.brand || searchParams.model || searchParams.year ||
    searchParams.condition || searchParams.min_price || searchParams.max_price ||
    searchParams.max_km || searchParams.source
  )
  const showHistogram = !!(searchParams.brand && searchParams.model)
  const [topDeals, stats, listingsData, distribution, insights] = await Promise.all([
    hasFilters ? [] : getTopDeals(),
    getStats(),
    getListings(searchParams),
    showHistogram
      ? getPriceDistribution(searchParams.brand, searchParams.model, searchParams.year)
      : Promise.resolve(null),
    hasFilters ? Promise.resolve([]) : getDailyInsights(),
  ])

  const groups: Record<string, any[]> = {}
  for (const l of listingsData.items) {
    const key = `${l.brand}||${l.model}||${l.year}`
    if (!groups[key]) groups[key] = []
    groups[key].push(l)
  }
  const groupList = Object.values(groups)

  return (
    <div className="space-y-6">

      {/* Hero header */}
      {!hasFilters && (
        <div className="pt-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
            Encuentra el mejor precio<br className="hidden sm:block" />{" "}
            <span className="text-brand">de autos en Panamá</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Comparamos anuncios de múltiples fuentes contra el precio real de mercado.
          </p>
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon="📋" label="Anuncios activos" value={Number(stats.total_listings).toLocaleString()} />
            <StatCard icon="🏷️" label="Marcas" value={stats.total_brands} />
            <StatCard icon="💰" label="Precio promedio" value={`$${Number(stats.avg_price).toLocaleString()}`} />
            <StatCard icon="🌐" label="Fuentes" value={stats.total_sites} />
          </div>
          {stats.last_updated && (
            <p className="text-xs text-gray-400 text-right">
              Datos actualizados: <span className="font-medium text-gray-500">{formatLastUpdated(stats.last_updated)}</span>
            </p>
          )}
        </div>
      )}

      {/* Filtros */}
      <form method="GET" className="bg-white rounded-xl border border-gray-200 shadow-card p-4 space-y-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Buscar autos</p>

        {/* Fila 1: marca, modelo, año, condición */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600">Marca</label>
            <input name="brand" defaultValue={searchParams.brand ?? ""} placeholder="Toyota, Kia…" className={`${inputCls} w-36`} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600">Modelo</label>
            <input name="model" defaultValue={searchParams.model ?? ""} placeholder="Corolla, Sportage…" className={`${inputCls} w-40`} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600">Año</label>
            <input name="year" type="number" defaultValue={searchParams.year ?? ""} placeholder="2020" min="1990" max="2026" className={`${inputCls} w-24`} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600">Condición</label>
            <select name="condition" defaultValue={searchParams.condition ?? ""} className={`${inputCls} w-32`}>
              <option value="">Todos</option>
              <option value="Usado">Usado</option>
              <option value="Nuevo">Nuevo</option>
            </select>
          </div>
        </div>

        {/* Fila 2: precio y km */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600">Precio mín ($)</label>
            <input name="min_price" type="number" defaultValue={searchParams.min_price ?? ""} placeholder="5,000" min="0" className={`${inputCls} w-28`} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600">Precio máx ($)</label>
            <input name="max_price" type="number" defaultValue={searchParams.max_price ?? ""} placeholder="20,000" min="0" className={`${inputCls} w-28`} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600">Km máx</label>
            <input name="max_km" type="number" defaultValue={searchParams.max_km ?? ""} placeholder="100,000" min="0" className={`${inputCls} w-28`} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-brand text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brand-dark transition-colors shadow-sm">
              Buscar
            </button>
            {hasFilters && (
              <a href="/" className="border border-gray-200 px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 transition-colors">
                Limpiar
              </a>
            )}
          </div>
        </div>

        {/* Fila 3: fuentes */}
        <div className="border-t border-gray-100 pt-3">
          <Suspense fallback={<div className="h-8" />}>
            <SourceFilter defaultSource={searchParams.source ?? ""} />
          </Suspense>
        </div>
      </form>

      {/* Insights del día */}
      {!hasFilters && insights.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-base font-bold text-gray-900">💡 Datos curiosos de hoy</h2>
            <span className="text-xs text-gray-400">actualizado cada 12h</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {insights.map((insight: any, i: number) => (
              <InsightCard key={i} insight={insight} />
            ))}
          </div>
        </section>
      )}

      {/* Top deals */}
      {!hasFilters && topDeals.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-base font-bold text-gray-900">🔥 Mejores ofertas del día</h2>
            <span className="text-xs text-gray-400">{topDeals.length} seleccionados</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {topDeals.map((l: any) => <ListingCard key={l.listing_id} listing={l} />)}
          </div>
        </section>
      )}

      {/* Listings agrupados */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {hasFilters ? "Resultados de búsqueda" : "Todos los autos"}
            </h2>
            {groupList.length > 0 && (
              <p className="text-xs text-gray-400 mt-0.5">
                {groupList.length} {groupList.length === 1 ? "modelo" : "modelos"} · {listingsData.total} anuncios
              </p>
            )}
          </div>
          <form method="GET">
            {Object.entries(searchParams)
              .filter(([k]) => k !== "sort")
              .map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={v as string} />
              ))}
            <SortSelect defaultValue={searchParams.sort ?? "score"} />
          </form>
        </div>

        {/* Histograma de precios */}
        {distribution && distribution.prices.length >= 3 && (
          <div className="mb-4">
            <PriceHistogram
              prices={distribution.prices}
              avgPrice={stats?.avg_price ? Number(stats.avg_price) : undefined}
            />
          </div>
        )}

        {/* Leyenda del score */}
        <div className="flex flex-wrap gap-3 mb-4 px-1">
          <span className="text-xs text-gray-400 self-center font-medium">Puntaje:</span>
          <span className="inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-2.5 py-1">
            🔥 9+ <span className="text-green-600 font-normal">Oferta excepcional (&gt;30% bajo mercado)</span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2.5 py-1">
            👍 7–9 <span className="text-blue-600 font-normal">Buen precio</span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2.5 py-1">
            ⚠️ &lt;7 <span className="text-amber-600 font-normal">Precio de mercado o alto</span>
          </span>
        </div>

        {groupList.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-semibold text-gray-700">Sin resultados</p>
            <p className="text-sm text-gray-400 mt-1">Prueba con otros filtros</p>
            {hasFilters && (
              <a href="/" className="mt-4 inline-block text-sm text-brand font-medium hover:underline">
                Ver todos los autos →
              </a>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupList.map((listings) => (
              <ListingGroup
                key={`${listings[0].brand}-${listings[0].model}-${listings[0].year}`}
                listings={listings}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
