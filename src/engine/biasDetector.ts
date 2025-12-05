import type { Review } from '../types/models'

function keyForText(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g,'').slice(0,80).trim()
}

export function detectDuplicates(reviews: Review[]) {
  const map = new Map<string, string[]>()
  for (const r of reviews) {
    const k = keyForText(r.text)
    const arr = map.get(k) ?? []
    arr.push(r.id)
    map.set(k, arr)
  }
  const clusters = [...map.entries()].filter(([_, arr]) => arr.length > 1)
  const flagged = clusters.flatMap(([_, arr]) => arr)
  return { clusters, flagged }
}

export function detectSpikes(reviews: Review[]) {
  const d: Record<string, number> = {}
  for (const r of reviews) {
    const day = r.date.slice(0,10)
    d[day] = (d[day] || 0) + 1
  }
  const counts = Object.values(d)
  const avg = counts.length ? counts.reduce((a,b)=>a+b,0)/counts.length : 0
  const spikes = Object.entries(d).filter(([_,v]) => v > Math.max(3, avg*3))
  return { spikes, avg }
}

export function biasDetector(reviews: Review[]) {
  const { flagged } = detectDuplicates(reviews)
  const { spikes } = detectSpikes(reviews)
  const dupRatio = reviews.length ? flagged.length / reviews.length : 0
  const biasScore = Math.round((dupRatio * 60 + (spikes.length ? 40 : 0)))
  return { biasScore, flaggedReviewIds: flagged, spikes }
}
