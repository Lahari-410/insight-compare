// src/components/comparator/CompletionCard.tsx
import React from 'react'

export default function CompletionCard({ title, comp }: { title?: string; comp: any }) {
  if (!comp) return null
  const pct = Math.round(comp.probability * 100)
  const accent = pct > 70 ? 'text-green-600' : pct > 40 ? 'text-yellow-600' : 'text-sky-600'
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-500">{title}</div>
          <div className={`text-2xl font-bold mt-2 ${accent}`}>{pct}%</div>
        </div>

        <div className="text-xs text-slate-500">
          <div className="mb-1">Est. completion</div>
          <div className="text-right">{comp.recommendedPlan.weeks} wk plan</div>
        </div>
      </div>

      <div className="mt-3 text-sm text-slate-600">
        <div className="font-medium mb-1">Why this score</div>
        <ul className="list-disc list-inside">
          {comp.factors.map((f: any) => (
            <li key={f.name}>{f.name}: {Math.round(f.impact * 100) / 100}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
