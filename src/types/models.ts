// small, human-friendly models file
export type Review = {
  id: string
  text: string
  rating: number
  source: string
  date: string
  verified: boolean
  helpful: number
  authorAgeDays?: number
}

export type Module = {
  title: string
  lengthHours: number
  difficulty: number
}

export interface Course {
  id: string
  title: string
  provider: string
  price: number
  durationHours: number
  difficulty: number
  lastUpdated: string

  // ⭐ Add this field
  topics?: string[]

  // Existing field
  modules: {
    title: string
    lengthHours: number
    difficulty: number
  }[]
}
