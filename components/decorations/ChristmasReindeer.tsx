'use client'

import { useState, useEffect } from 'react'

export function ChristmasReindeer() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Show after a brief delay for a nice entrance
    const timer = setTimeout(() => setIsVisible(true), 500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      className={`fixed top-20 right-4 z-50 transition-all duration-1000 ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'
      }`}
    >
      <div className="relative group cursor-pointer hover:scale-110 transition-transform duration-300">
        {/* Reindeer SVG */}
        <div className="text-6xl animate-bounce-slow" style={{ animationDuration: '3s' }}>
          🦌
        </div>

        {/* Red nose glow effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full blur-sm animate-pulse pointer-events-none" />

        {/* Tooltip on hover */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1 bg-red-600 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
          Happy Holidays! 🎄
        </div>
      </div>
    </div>
  )
}
