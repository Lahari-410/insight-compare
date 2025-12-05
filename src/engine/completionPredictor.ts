import type { Review } from '../types/models'

function negativeFraction(reviews: Review[]) {
  if (!reviews.length) return 0
  return reviews.filter(r => r.rating <= 2).length / reviews.length
}

function sigmoid(x: number) {
  return 1 / (1 + Math.exp(-x))
}

export function completionPredictor({ weeklyHours, priorExperienceYears, courseDifficulty, reviews }: {
  weeklyHours: number
  priorExperienceYears: number
  courseDifficulty: number
  reviews: Review[]
}) {
  const neg = negativeFraction(reviews)
  // simple intuition: more hours & experience -> better chance; difficulty & negatives lower it
  const x = weeklyHours * 0.5 + priorExperienceYears * 0.3 - courseDifficulty * 0.8 - neg * 1.5
  const probability = sigmoid(x)
  const factors = [
    { name: 'weeklyHours', impact: weeklyHours * 0.5 },
    { name: 'priorExperienceYears', impact: priorExperienceYears * 0.3 },
    { name: 'courseDifficulty', impact: -courseDifficulty * 0.8 },
    { name: 'negativeReviews', impact: -neg * 1.5 }
  ]
  return { probability, factors, recommendedPlan: { weeks: Math.max(1, Math.round((courseDifficulty * 4) / Math.max(1, weeklyHours))), hoursPerWeek: weeklyHours } }
}
