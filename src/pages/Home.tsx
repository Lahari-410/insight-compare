// src/pages/Home.tsx
import React, { useEffect, useState } from 'react'
import CompareForm from '../components/comparator/CompareForm'
import ComparisonResult from '../components/comparator/ComparisonResult'
import type { Course } from '../types/models'

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  useEffect(() => {
    fetch('/data/courses.json')
      .then(r => r.json())
      .then((data: Course[]) => setCourses(data))
      .catch(() => setCourses([]))
  }, [])

  return (
    <div className="min-h-screen py-8">
      <div className="container-max">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="badge">InsightCompare</div>
              <h1 className="h1 mt-3">Compare courses — quickly & clearly</h1>
              <p className="kicker mt-1">Frontend-only demo · explainable scores · built with React + TypeScript</p>
            </div>

            <div className="text-sm text-slate-500">
              <div>Tip: select up to 4 courses to compare</div>
            </div>
          </div>
        </header>

        <div className="space-y-6">
          <CompareForm
            courses={courses}
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
            maxSelect={4}
          />

          <div>
            {selectedIds.length === 0 ? (
              <div className="card">
                <div className="kicker">No courses selected</div>
                <div className="mt-2">Pick a few courses above to compare ratings, reviews and completion estimates.</div>
              </div>
            ) : (
              <div>
                <ComparisonResult ids={selectedIds} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
