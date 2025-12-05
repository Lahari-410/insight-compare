import type { Course } from '../types/models'
export type Severity = 'low'|'medium'|'high'

export function hardestModuleRisk(course: Course) {
  const scores = course.modules.map(m => ({ title: m.title, severity: m.difficulty * (m.lengthHours / Math.max(1, course.durationHours)) }))
  scores.sort((a,b) => b.severity - a.severity)
  const top = scores[0] ?? { title: 'N/A', severity: 0 }
  const band: Severity = top.severity > 1 ? 'high' : top.severity > 0.5 ? 'medium' : 'low'
  return { top, severityBand: band, scores }
}
