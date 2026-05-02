"use client"

interface Props {
  prices: number[]
  currentPrice?: number
  avgPrice?: number
  buckets?: number
}

export function PriceHistogram({ prices, currentPrice, avgPrice, buckets = 8 }: Props) {
  if (prices.length < 3) return null

  const min = Math.min(...prices)
  const max = Math.max(...prices)
  if (min === max) return null

  const bucketSize = (max - min) / buckets
  const counts = Array(buckets).fill(0)
  for (const p of prices) {
    const i = Math.min(Math.floor((p - min) / bucketSize), buckets - 1)
    counts[i]++
  }
  const maxCount = Math.max(...counts)

  const currentBucket = currentPrice !== undefined
    ? Math.min(Math.floor((currentPrice - min) / bucketSize), buckets - 1)
    : -1

  const avgBucket = avgPrice !== undefined
    ? Math.min(Math.floor((avgPrice - min) / bucketSize), buckets - 1)
    : -1

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-card p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-bold text-gray-900">Distribución de precios</p>
          <p className="text-xs text-gray-400 mt-0.5">{prices.length} anuncios en el mercado</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {currentPrice !== undefined && (
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-brand inline-block" />
              Tu búsqueda
            </span>
          )}
          {avgPrice !== undefined && (
            <span className="flex items-center gap-1">
              <span className="w-3 h-1 bg-gray-400 inline-block" />
              Promedio
            </span>
          )}
        </div>
      </div>

      <div className="flex items-end gap-1 h-24">
        {counts.map((count, i) => {
          const height = maxCount > 0 ? Math.max((count / maxCount) * 100, count > 0 ? 4 : 0) : 0
          const isCurrent = i === currentBucket
          const isAvg = i === avgBucket && i !== currentBucket
          const bucketMin = Math.round(min + i * bucketSize)
          const bucketMax = Math.round(min + (i + 1) * bucketSize)
          const label = `$${bucketMin.toLocaleString()} – $${bucketMax.toLocaleString()}: ${count} anuncio${count !== 1 ? "s" : ""}`

          return (
            <div key={i} className="flex-1 flex flex-col justify-end" style={{ height: "96px" }} title={label}>
              <div
                className={`w-full rounded-t-sm transition-all ${
                  isCurrent ? "bg-brand" : isAvg ? "bg-gray-400" : "bg-gray-200"
                }`}
                style={{ height: `${height}%` }}
              />
            </div>
          )
        })}
      </div>

      <div className="flex justify-between mt-1.5">
        <span className="text-[10px] text-gray-400">${min.toLocaleString()}</span>
        <span className="text-[10px] text-gray-400">${max.toLocaleString()}</span>
      </div>

      {currentPrice !== undefined && avgPrice !== undefined && (
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
          <span className="text-gray-500">
            Este precio: <span className="font-bold text-gray-900">${currentPrice.toLocaleString()}</span>
          </span>
          <span className="text-gray-500">
            Promedio mercado: <span className="font-semibold text-gray-700">${avgPrice.toLocaleString()}</span>
          </span>
        </div>
      )}
    </div>
  )
}
