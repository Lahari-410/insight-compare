import type { Review } from '../types/models'

function hasUsefulWords(text: string) {
  const kws = ['project','lab','assignment','example','test','exercise']
  return kws.some(k => text.toLowerCase().includes(k))
}

export function computeRelevance(review: Review) {
  let score = 0
  if (review.text.length > 60) score += 0.5
  if (review.helpful >= 5) score += 0.3
  if (review.verified) score += 0.2
  if (hasUsefulWords(review.text)) score += 0.2
  if (review.text.length < 25) score -= 0.4
  return Math.max(0, Math.min(1, score))
}

export function noiseFilter(reviews: Review[], threshold = 0.35) {
  const scored = reviews.map(r => ({ ...r, relevance: computeRelevance(r) }))
  const kept = scored.filter(s => s.relevance >= threshold).sort((a,b) => b.relevance - a.relevance)
  const filteredCount = reviews.length - kept.length
  const noiseRatio = reviews.length ? filteredCount / reviews.length : 0
  return { kept, filteredCount, noiseRatio }
}
