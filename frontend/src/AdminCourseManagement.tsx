
import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  BookOpen,
  Plus,
  Layers,
  RefreshCw,
  FileText,
  CheckCircle,
  Upload,
} from 'lucide-react'

import LessonManagement from './LessonManagement'
import './AdminCourseManagement.css'

type AuthUser = {
  id: string
  fullName: string
  email: string
  role: string
  accessToken: string
  tokenType: string
}

type Track = {
  id: string
  title: string
}

type Course = {
  id: string
  title: string
  description: string
  level: string
  durationWeeks: number
  status: string
  learningTrackId: string
  learningTrackTitle: string
  moduleCount: number
}

type CourseModule = {
  id: string
  title: string
  description: string
  sequenceNumber: number
  lessonCount: number
}

const API_BASE_URL = 'https://ubiquitous-space-tribble-66769r9wv5h56xw-8080.app.github.dev'

export default function AdminCourseManagement({
  user,
}: {
  user: AuthUser
}) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [modules, setModules] = useState<CourseModule[]>([])

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [selectedModule, setSelectedModule] =
    useState<CourseModule | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [level, setLevel] = useState('Beginner')
  const [durationWeeks, setDurationWeeks] = useState(4)
  const [learningTrackId, setLearningTrackId] = useState('')

  const [moduleTitle, setModuleTitle] = useState('')
  const [moduleDescription, setModuleDescription] = useState('')
  const [moduleSequence, setModuleSequence] = useState(1)

  const headers = {
    Authorization: `${user.tokenType} ${user.accessToken}`,
    'Content-Type': 'application/json',
  }

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [tracksResponse, coursesResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/tracks`, { headers }),
        fetch(`${API_BASE_URL}/api/admin/courses`, { headers }),
      ])

      if (!tracksResponse.ok || !coursesResponse.ok) {
        throw new Error('Unable to load course management data.')
      }

      const tracksData: Track[] = await tracksResponse.json()
      const coursesData: Course[] = await coursesResponse.json()

      setTracks(tracksData)
      setCourses(coursesData)

      if (!learningTrackId && tracksData.length > 0) {
        setLearningTrackId(tracksData[0].id)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load data.'
      )
    } finally {
      setLoading(false)
    }
  }, [user.accessToken, user.tokenType])

  useEffect(() => {
    void loadData()
  }, [loadData])

  async function handleCreateCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/courses`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title,
          description,
          level,
          durationWeeks,
          learningTrackId,
        }),
      })

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.message || 'Unable to create course.'
        )
      }

      setSuccess(`Course "${title}" created successfully.`)
      setTitle('')
      setDescription('')
      setLevel('Beginner')
      setDurationWeeks(4)

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to create course.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function openModules(course: Course) {
    setError('')
    setSuccess('')
    setSelectedCourse(course)
    setSelectedModule(null)
    setModules([])

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/courses/${course.id}/modules`,
        { headers }
      )

      if (!response.ok) {
        throw new Error('Unable to load course modules.')
      }

      const data: CourseModule[] = await response.json()

      setModules(data)
      setModuleSequence(data.length + 1)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load modules.'
      )
    }
  }

  async function handleCreateModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedCourse) return

    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/courses/${selectedCourse.id}/modules`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            title: moduleTitle,
            description: moduleDescription,
            sequenceNumber: moduleSequence,
          }),
        }
      )

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.message || 'Unable to create module.'
        )
      }

      setSuccess(`Module "${moduleTitle}" created successfully.`)
      setModuleTitle('')
      setModuleDescription('')

      await openModules(selectedCourse)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to create module.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function handlePublishCourse(course: Course) {
    const confirmed = window.confirm(
      `Are you sure you want to publish "${course.title}"?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/courses/${course.id}/publish`,
        {
          method: 'PATCH',
          headers,
        }
      )

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.message || 'Unable to publish course.'
        )
      }

      setSuccess(`"${course.title}" published successfully.`)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to publish course.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-course-management">
      <div className="admin-course-heading">
        <div>
          <h2>Course Management</h2>
          <p>Create courses, organise modules and manage lessons.</p>
        </div>

        <button
          type="button"
          className="admin-manage-button"
          onClick={() => void loadData()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}
      {success && <div className="admin-success">{success}</div>}

      <div className="admin-course-layout">
        <section className="admin-course-form">
          <h3>
            <Plus size={18} /> Create New Course
          </h3>

          <form onSubmit={handleCreateCourse}>
            <label>Course Title</label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Core Java & Java 21"
              required
            />

            <label>Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the course..."
              rows={4}
              required
            />

            <label>Learning Track</label>
            <select
              value={learningTrackId}
              onChange={(event) => setLearningTrackId(event.target.value)}
              required
            >
              <option value="">Select a learning track</option>
              {tracks.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.title}
                </option>
              ))}
            </select>

            <label>Difficulty Level</label>
            <select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <label>Duration (Weeks)</label>
            <input
              type="number"
              min="1"
              value={durationWeeks}
              onChange={(event) =>
                setDurationWeeks(Number(event.target.value))
              }
              required
            />

            <button
              type="submit"
              className="admin-primary-button"
              disabled={saving || !learningTrackId}
            >
              <Plus size={17} />
              {saving ? 'Saving...' : 'Create Course'}
            </button>
          </form>
        </section>

        <section className="admin-course-list">
          <h3>
            <BookOpen size={18} /> Existing Courses
          </h3>

          {loading ? (
            <p>Loading courses...</p>
          ) : courses.length === 0 ? (
            <p>No courses created yet.</p>
          ) : (
            courses.map((course) => (
              <div className="admin-course-card" key={course.id}>
                <div className="admin-course-card-header">
                  <div>
                    <h4>{course.title}</h4>
                    <p>{course.description}</p>
                  </div>

                  <span
                    className={
                      course.status === 'PUBLISHED'
                        ? 'admin-status-published'
                        : 'admin-status-draft'
                    }
                  >
                    {course.status}
                  </span>
                </div>

                <div className="admin-course-meta">
                  <span>{course.level}</span>
                  <span>{course.durationWeeks} weeks</span>
                  <span>{course.moduleCount} modules</span>
                </div>

                <div className="admin-course-actions">
                  <button
                    type="button"
                    className="admin-manage-button"
                    onClick={() => void openModules(course)}
                  >
                    <Layers size={15} />
                    Manage Modules
                  </button>

                  {course.status === 'DRAFT' && (
                    <button
                      type="button"
                      className="admin-publish-button"
                      onClick={() => void handlePublishCourse(course)}
                      disabled={saving}
                    >
                      <Upload size={15} />
                      Publish Course
                    </button>
                  )}

                  {course.status === 'PUBLISHED' && (
                    <span className="admin-status-published">
                      <CheckCircle size={15} />
                      Published
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      {selectedCourse && (
        <section className="admin-module-panel">
          <div className="admin-module-heading">
            <div>
              <h3>Module Management</h3>
              <p>{selectedCourse.title}</p>
            </div>
          </div>

          <div className="admin-module-layout">
            <form onSubmit={handleCreateModule}>
              <h4>Add New Module</h4>

              <label>Module Title</label>
              <input
                value={moduleTitle}
                onChange={(event) => setModuleTitle(event.target.value)}
                placeholder="e.g. Java Fundamentals and OOP"
                required
              />

              <label>Description</label>
              <textarea
                value={moduleDescription}
                onChange={(event) =>
                  setModuleDescription(event.target.value)
                }
                rows={3}
                placeholder="Module description..."
                required
              />

              <label>Sequence Number</label>
              <input
                type="number"
                min="1"
                value={moduleSequence}
                onChange={(event) =>
                  setModuleSequence(Number(event.target.value))
                }
                required
              />

              <button
                type="submit"
                className="admin-primary-button"
                disabled={saving}
              >
                <Plus size={16} />
                Add Module
              </button>
            </form>

            <div>
              <h4>Course Modules</h4>

              {modules.length === 0 ? (
                <p>No modules added yet.</p>
              ) : (
                modules.map((module) => (
                  <div className="admin-module-item" key={module.id}>
                    <div className="admin-module-number">
                      {module.sequenceNumber}
                    </div>

                    <div className="admin-module-content">
                      <strong>{module.title}</strong>
                      <p>{module.description}</p>
                      <span>
                        {module.lessonCount} lessons
                      </span>
                    </div>

                    <button
                      type="button"
                      className="admin-manage-button"
                      onClick={() => setSelectedModule(module)}
                    >
                      <FileText size={15} />
                      Manage Lessons
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {selectedModule && (
            <LessonManagement
              moduleId={selectedModule.id}
              moduleTitle={selectedModule.title}
              user={user}
            />
          )}
        </section>
      )}
    </div>
  )
}
