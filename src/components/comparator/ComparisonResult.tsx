// src/components/comparator/ComparisonResult.tsx
import React, { useEffect, useState } from 'react'
import type { Course, Review } from '../../types/models'
import { noiseFilter } from '../../engine/noiseFilter'
import { biasDetector } from '../../engine/biasDetector'
import { hardestModuleRisk } from '../../engine/stressTest'
import { completionPredictor } from '../../engine/completionPredictor'
import { computeRisk } from '../../engine/riskAggregator'
import ReviewList from './ReviewList'
import CompletionCard from './CompletionCard'
import RiskMeter from './RiskMeter'

export default function ComparisonResult({ ids }: { ids: string[] }) {
  const [courses, setCourses] = useState<Course[]>([])
  const [reviewsById, setReviewsById] = useState<Record<string, Review[]>>({})
  const [signalOnly, setSignalOnly] = useState(true)
  const [hoursMap, setHoursMap] = useState<Record<string, number>>({}) // weeklyHours per course id

  useEffect(() => {
    fetch('/data/courses.json')
      .then(r => r.json())
      .then((arr: Course[]) => setCourses(arr.filter(c => ids.includes(c.id))))
      .catch(() => setCourses([]))

    ids.forEach(id => {
      fetch(`/data/reviews-${id}.json`)
        .then(r => r.json())
        .then((data: Review[]) => setReviewsById(prev => ({ ...prev, [id]: data })))
        .catch(() => setReviewsById(prev => ({ ...prev, [id]: [] })))
    })

    // initialize hours for new ids (default 3)
    setHoursMap(prev => {
      const copy = { ...prev }
      ids.forEach(id => {
        if (!copy[id]) copy[id] = 3
      })
      return copy
    })

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')])

  function setHours(id: string, v: number) {
    setHoursMap(prev => ({ ...prev, [id]: v }))
  }

  const cards = courses.map(course => {
    const raw = reviewsById[course.id] ?? []
    const nf = noiseFilter(raw)
    const bias = biasDetector(nf.kept)
    const stress = hardestModuleRisk(course)
    // use hours from state (interactive)
    const weeklyHours = hoursMap[course.id] ?? 3
    const completion = completionPredictor({
      weeklyHours,
      priorExperienceYears: 0.5,
      courseDifficulty: course.difficulty,
      reviews: nf.kept
    })
    const risk = computeRisk(nf.kept, bias.biasScore, stress.severityBand)
    return { course, raw, nf, bias, stress, completion, risk, weeklyHours }
  })

  return (
    <div className="space-y-6">
      {/* summary row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(c => (
          <div key={c.course.id} className="card">
            <div className="flex justify-between items-start">
              <div className="pr-4">
                <div className="font-semibold text-slate-800">{c.course.title}</div>
                <div className="text-sm text-slate-500 mt-1">{c.course.provider} • {c.course.durationHours} hrs</div>
              </div>

              <div className="text-right">
                <RiskMeter risk={c.risk} />
              </div>
            </div>

            <div className="mt-3 text-sm text-slate-700">
              <div><strong>Hardest module:</strong> {c.stress.top.title} — <span className="capitalize">{c.stress.severityBand}</span></div>
              <div className="mt-2"><strong>Completion (est.):</strong> {Math.round(c.completion.probability * 100)}%</div>

              <div className="mt-3">
                <label className="text-xs text-slate-500">Weekly study hours: <strong>{c.weeklyHours}</strong></label>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={c.weeklyHours}
                  onChange={e => setHours(c.course.id, Number(e.target.value))}
                  className="w-full mt-2"
                />
              </div>

              <div className="mt-3 text-xs text-slate-500">
                <div>Filtered {c.nf.filteredCount} noisy reviews ({Math.round(c.nf.noiseRatio * 100)}%)</div>
                <div>Duplicate reviews flagged: {c.bias.flaggedReviewIds.length}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* reviews */}
      <div className="card">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Reviews</h3>
          <label className="inline-flex items-center text-sm text-slate-600">
            <input type="checkbox" className="mr-2 h-4 w-4" checked={signalOnly} onChange={e => setSignalOnly(e.target.checked)} />
            Show only high-signal reviews
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {cards.map(item => (
            <div key={item.course.id}>
              <h4 className="font-semibold mb-2">{item.course.title} <span className="text-xs text-slate-500">({(item.raw ?? []).length} reviews)</span></h4>
              <ReviewList reviews={signalOnly ? item.nf.kept : item.raw} flaggedIds={item.bias.flaggedReviewIds} />
            </div>
          ))}
        </div>
      </div>

      {/* completion */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(c => (
          <CompletionCard key={c.course.id} title={`${c.course.title} — Completion`} comp={c.completion} />
        ))}
      </div>
    </div>
  )
}
