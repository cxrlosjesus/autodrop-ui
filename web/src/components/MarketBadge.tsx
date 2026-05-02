export function MarketBadge({
  vsMarketPct,
  vsMarketAbs,
}: {
  vsMarketPct: number | null
  vsMarketAbs: number | null
}) {
  if (vsMarketPct === null) return null

  const isNeutral = Math.abs(vsMarketPct) < 0.5
  const isGood = vsMarketPct < -0.5
  const savings = vsMarketAbs !== null ? Math.abs(Math.round(vsMarketAbs)) : null

  if (isNeutral) {
    return (
      <span className="text-xs text-gray-400 font-medium bg-gray-100 rounded-full px-2 py-0.5">
        Precio mercado
      </span>
    )
  }

  if (isGood) {
    return (
      <div className="flex flex-col items-end gap-0.5">
        <span className="text-xs font-bold text-green-700 bg-green-100 border border-green-200 rounded-full px-2.5 py-0.5">
          ↓ {Math.abs(vsMarketPct).toFixed(1)}% vs mercado
        </span>
        {savings !== null && savings > 0 && (
          <span className="text-[11px] text-green-600 font-semibold">
            Ahorro ~${savings.toLocaleString()}
          </span>
        )}
      </div>
    )
  }

  return (
    <span className="text-xs font-medium text-red-500 bg-red-50 border border-red-100 rounded-full px-2.5 py-0.5">
      ↑ +{vsMarketPct.toFixed(1)}% vs mercado
    </span>
  )
}
