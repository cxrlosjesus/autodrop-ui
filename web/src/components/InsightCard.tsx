interface Insight {
  type: string
  emoji: string
  hook: string
  subtext: string
  stat: string
  stat_color: "green" | "amber" | "blue" | "red"
  cta: string
  link: string
}

const STAT_COLORS: Record<string, string> = {
  green: "text-green-700 bg-green-50 border-green-200",
  amber: "text-amber-700 bg-amber-50 border-amber-200",
  blue:  "text-blue-700 bg-blue-50 border-blue-200",
  red:   "text-red-600 bg-red-50 border-red-200",
}

const BORDER_COLORS: Record<string, string> = {
  green: "border-l-green-400",
  amber: "border-l-amber-400",
  blue:  "border-l-blue-400",
  red:   "border-l-red-400",
}

export function InsightCard({ insight: i }: { insight: Insight }) {
  const statStyle = STAT_COLORS[i.stat_color] ?? STAT_COLORS.blue
  const borderStyle = BORDER_COLORS[i.stat_color] ?? "border-l-gray-200"

  return (
    <a
      href={i.link}
      className={`group block bg-white rounded-xl border border-gray-200 border-l-4 ${borderStyle} shadow-card hover:shadow-card-hover transition-all p-4 space-y-2`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl shrink-0 leading-none mt-0.5">{i.emoji}</span>
        <p className="font-bold text-gray-900 text-sm leading-snug group-hover:text-brand transition-colors">
          {i.hook}
        </p>
      </div>

      <p className="text-xs text-gray-400 pl-9">{i.subtext}</p>

      <div className="pl-9 flex items-center justify-between gap-2">
        <span className={`text-xs font-bold border rounded-full px-2.5 py-0.5 ${statStyle}`}>
          {i.stat}
        </span>
        <span className="text-xs text-brand font-semibold group-hover:underline shrink-0">
          {i.cta}
        </span>
      </div>
    </a>
  )
}
