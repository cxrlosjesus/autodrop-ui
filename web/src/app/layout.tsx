import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "AutoPulse Panamá — Encuentra el mejor precio",
  description: "Compara precios de autos usados en Panamá contra el mercado real",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-gray-50 text-gray-900 min-h-screen font-sans">
        <div className="h-0.5 bg-gradient-to-r from-brand to-blue-400" />
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand to-blue-500 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow shrink-0">
                <span className="text-lg leading-none">🚗</span>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-base font-black text-gray-900 tracking-tight">AutoPulse</span>
                <span className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">Panamá</span>
              </div>
            </a>
            <div className="flex items-center gap-3">
              <span className="hidden sm:flex items-center gap-1.5 text-xs text-gray-400">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                Datos en vivo · Panamá
              </span>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-16">{children}</main>
      </body>
    </html>
  )
}
