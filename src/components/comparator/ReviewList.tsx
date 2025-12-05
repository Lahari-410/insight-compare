import React from 'react'
import type { Review } from '../../types/models'

export default function ReviewList({ reviews, flaggedIds = [] }: { reviews: Review[]; flaggedIds?: string[] }) {
  if (!reviews || reviews.length === 0) {
    return <div className="text-sm text-slate-500">No reviews available.</div>
  }

  return (
    <div className="space-y-3">
      {reviews.map(r => {
        const flagged = flaggedIds.includes(r.id)
        return (
          <article key={r.id} className={`border rounded p-3 ${flagged ? 'bg-red-50 border-red-200' : 'bg-white'}`}>
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm text-slate-600">{r.source} • {new Date(r.date).toLocaleDateString()}</div>
                <div className="mt-2 text-slate-800">{r.text}</div>
                <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
                  <div>{r.verified ? 'Verified' : 'Unverified'} • {r.authorAgeDays ? `${r.authorAgeDays}d old` : ''}</div>
                  <div>{r.helpful} helpful</div>
                </div>
              </div>

              <div className="ml-4 text-sky-600 font-semibold text-lg">{r.rating}★</div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
