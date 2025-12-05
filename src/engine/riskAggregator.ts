import type { Review } from '../types/models'
export function computeRisk(reviews: Review[], biasScore: number, stressSeverity: 'low'|'medium'|'high') {
  const negPct = reviews.length ? reviews.filter(r => r.rating <= 2).length / reviews.length : 0
  const stressVal = stressSeverity === 'high' ? 1 : stressSeverity === 'medium' ? 0.6 : 0.2
  const biasNorm = Math.min(100, Math.max(0, biasScore)) / 100
  const raw = negPct * 0.5 + biasNorm * 0.25 + stressVal * 0.25
  const riskScore = Math.round(Math.min(1, raw) * 100)
  const breakdown = [
    { name: 'negativeReviews', value: Math.round(negPct * 100) },
    { name: 'bias', value: Math.round(biasNorm * 100) },
    { name: 'stress', value: Math.round(stressVal * 100) }
  ]
  return { riskScore, breakdown }
}
