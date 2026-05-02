"use client"
import { useRouter, useSearchParams } from "next/navigation"

const SOURCES = [
  {
    key: "encuentra24",
    label: "Encuentra24",
    active: "bg-blue-100 text-blue-700 border-blue-300",
    inactive: "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100",
  },
  {
    key: "carspot",
    label: "CarSpot",
    active: "bg-green-100 text-green-700 border-green-300",
    inactive: "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100",
  },
  {
    key: "automarket",
    label: "AutoMarket",
    active: "bg-purple-100 text-purple-700 border-purple-300",
    inactive: "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100",
  },
  {
    key: "champion",
    label: "Champion",
    active: "bg-teal-100 text-teal-700 border-teal-300",
    inactive: "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100",
  },
] as const

export function SourceFilter({ defaultSource = "" }: { defaultSource?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const sourceValue = searchParams.get("source") ?? defaultSource
  const selected = sourceValue.split(",").filter(Boolean)

  function toggle(key: string) {
    const params = new URLSearchParams(searchParams.toString())
    const current = (params.get("source") ?? "").split(",").filter(Boolean)
    const next = current.includes(key)
      ? current.filter((s) => s !== key)
      : [...current, key]

    if (next.length === 0) {
      params.delete("source")
    } else {
      params.set("source", next.join(","))
    }
    router.push(`/?${params.toString()}`)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-gray-600">Fuente</label>
      <div className="flex flex-wrap gap-2">
        {SOURCES.map(({ key, label, active, inactive }) => {
          const isSelected = selected.includes(key)
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${isSelected ? active : inactive}`}
            >
              {isSelected && <span className="text-[10px]">✓</span>}
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
