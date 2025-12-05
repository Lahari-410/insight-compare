// src/components/comparator/RiskMeter.tsx
import React from 'react'

export default function RiskMeter({ risk }: { risk: { riskScore: number; breakdown: { name: string; value: number }[] } }) {
  const score = risk?.riskScore ?? 0
  const color = score > 70 ? 'bg-red-600' : score > 40 ? 'bg-yellow-400' : 'bg-green-500'
  const fill = Math.min(100, Math.max(0, score))
  return (
    <div className="flex items-center gap-3">
      <div className={`${color} w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold`}>{score}</div>
      <div style={{ width: 140 }}>
        <div className="risk-bar">
          <div className="risk-fill" style={{ width: `${fill}%`, background: undefined }} />
        </div>
        <div className="text-xs text-slate-500 mt-1">
          {risk?.breakdown.map(b => <span key={b.name} className="mr-2">{b.name}: {Math.round(b.value)}%</span>)}
        </div>
      </div>
    </div>
  )
}
