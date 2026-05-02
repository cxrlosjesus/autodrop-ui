"use client"

export function SortSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <select
      name="sort"
      defaultValue={defaultValue}
      onChange={(e) => (e.target.form as HTMLFormElement).submit()}
      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
    >
      <option value="score">Mejor oferta</option>
      <option value="price_asc">Precio: menor a mayor</option>
      <option value="price_desc">Precio: mayor a menor</option>
      <option value="newest">Más recientes</option>
    </select>
  )
}
