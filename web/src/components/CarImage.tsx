"use client"

import { useState } from "react"

interface Props {
  brand: string
  model: string
  className?: string
}

export function CarImage({ brand, model, className = "" }: Props) {
  const [failed, setFailed] = useState(false)

  const query = encodeURIComponent(`${brand} ${model} automobile`)
  const src = `https://source.unsplash.com/featured/480x270/?${query}`

  if (failed) {
    return (
      <div className={`bg-gradient-to-br from-gray-100 to-gray-200 flex flex-col items-center justify-center gap-1 ${className}`}>
        <span className="text-3xl">🚗</span>
        <span className="text-[10px] text-gray-400 font-medium">{brand} {model}</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={`${brand} ${model}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  )
}
