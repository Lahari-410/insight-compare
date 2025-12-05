// src/components/comparator/CompareForm.tsx
import React, { useMemo, useState } from 'react'
import type { Course } from '../../types/models'

export default function CompareForm({
  courses,
  selectedIds,
  setSelectedIds,
  maxSelect = 4
}: {
  courses: Course[]
  selectedIds: string[]
  setSelectedIds: (ids: string[]) => void
  maxSelect?: number
}) {
  // local UI state for topic filter
  const [topicFilter, setTopicFilter] = useState<string>('all')

  // compute topic list from courses (deduped)
  const topics = useMemo(() => {
    const s = new Set<string>()
    courses.forEach(c => {
      (c.topics ?? []).forEach(t => s.add(t))
    })
    return ['all', ...Array.from(s).sort()]
  }, [courses])

  function toggle(id: string) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id))
      return
    }
    if (selectedIds.length >= maxSelect) {
      alert(`You can compare up to ${maxSelect} courses.`)
      return
    }
    setSelectedIds([...selectedIds, id])
  }

  // select all courses that match the current topicFilter (limited to maxSelect)
  function selectAllInTopic() {
    if (!topicFilter || topicFilter === 'all') {
      // select first maxSelect courses if user chooses 'all'
      setSelectedIds(courses.slice(0, maxSelect).map(c => c.id))
      return
    }

    const matching = courses.filter(c => (c.topics ?? []).includes(topicFilter)).map(c => c.id)
    if (matching.length === 0) {
      alert(`No courses found for topic "${topicFilter}"`)
      return
    }

    if (matching.length > maxSelect) {
      // pick a predictable slice and inform the user
      setSelectedIds(matching.slice(0, maxSelect))
      alert(`Found ${matching.length} courses for "${topicFilter}", selected the first ${maxSelect}.`)
      return
    }

    setSelectedIds(matching)
  }

  function clearAll() {
    setSelectedIds([])
  }

  // visible list respects the topic filter
  const visibleCourses = topicFilter === 'all' ? courses : courses.filter(c => (c.topics ?? []).includes(topicFilter))

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Choose courses to compare</h2>
          <div className="kicker text-sm mt-1">Pick up to {maxSelect} items — filter by topic and select all in that topic.</div>
        </div>

        <div className="flex items-center gap-3">
          <select value={topicFilter} onChange={e => setTopicFilter(e.target.value)} className="niceselect mr-2">
            {topics.map(t => <option key={t} value={t}>{t === 'all' ? 'All topics' : t}</option>)}
          </select>

          <button onClick={selectAllInTopic} className="text-sm text-sky-600 hover:underline">Select all in topic</button>
          <button onClick={clearAll} className="text-sm text-slate-500 hover:underline">Clear</button>
          <div className="text-sm text-slate-600">Selected: {selectedIds.length}/{maxSelect}</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visibleCourses.map(course => {
          const checked = selectedIds.includes(course.id)
          return (
            <label
              key={course.id}
              onClick={() => toggle(course.id)}
              className={`flex items-start gap-3 p-3 border rounded cursor-pointer transition-all duration-150 ${checked ? 'option-checked' : 'bg-white'}`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(course.id)}
                className="mt-1 h-4 w-4"
              />
              <div className="flex-1">
                <div className="font-medium text-slate-800">{course.title}</div>
                <div className="text-sm text-slate-500 mt-1">{course.provider} • {course.durationHours} hrs • Difficulty {course.difficulty}</div>
                <div className="text-xs mt-1">
                  {(course.topics ?? []).slice(0,3).map(t => <span key={t} className="badge mr-1">{t}</span>)}
                </div>
              </div>
              <div className="text-xs text-slate-600 text-right">
                <div className="font-semibold">{course.price ? `₹${course.price}` : 'Free'}</div>
                <div className="text-xs text-slate-400 mt-1">{course.lastUpdated}</div>
              </div>
            </label>
          )
        })}
      </div>
    </div>
  )
}
