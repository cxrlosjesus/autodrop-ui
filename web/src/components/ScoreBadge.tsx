interface Props {
  score: number | null
  size?: "sm" | "md" | "lg"
}

function getTier(score: number): { emoji: string; color: string } {
  if (score >= 9) return { emoji: "🔥", color: "bg-green-50 text-green-700 border-green-300" }
  if (score >= 7) return { emoji: "👍", color: "bg-blue-50 text-blue-700 border-blue-200" }
  if (score >= 5) return { emoji: "⚠️", color: "bg-amber-50 text-amber-700 border-amber-200" }
  return          { emoji: "↘",  color: "bg-red-50 text-red-600 border-red-200" }
}

export function ScoreBadge({ score, size = "md" }: Props) {
  if (score === null) return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-400 border border-gray-200">
      —
    </span>
  )

  const { emoji, color } = getTier(score)
  const sizeClass = size === "lg"
    ? "px-2.5 py-1 text-sm gap-1.5"
    : size === "sm"
    ? "px-1.5 py-0.5 text-[11px] gap-1"
    : "px-2 py-0.5 text-xs gap-1"

  return (
    <span className={`inline-flex items-center rounded-full font-bold border ${color} ${sizeClass}`}>
      {emoji} {score.toFixed(1)}
    </span>
  )
}
