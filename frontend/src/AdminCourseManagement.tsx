
import { useCallback, useEffect, useState } from 'react'
import {
  BookOpen,
  Plus,
  Layers,
  RefreshCw,
  Send,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  AlertCircle,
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
  category?: string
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

const API_BASE_URL = '/api'

function AdminCourseManagement({ user }: { user: AuthUser }) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [modules, setModules] = useState<CourseModule[]>([])

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [selectedModule, setSelectedModule] =
    useState<CourseModule | null>(null)

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showModuleForm, setShowModuleForm] = useState(false)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [publishingCourseId, setPublishingCourseId] = useState<string | null>(
    null
  )

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    level: 'Beginner',
    durationWeeks: 4,
    learningTrackId: '',
  })

  const [moduleForm, setModuleForm] = useState({
    title: '',
    description: '',
    sequenceNumber: 1,
  })

  const authHeaders = {
    Authorization: `${user.tokenType} ${user.accessToken}`,
    'Content-Type': 'application/json',
  }

  const handleApiError = (message: string) => {
    setError(message)
    setSuccess('')
  }

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [tracksResponse, coursesResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/tracks`, {
          headers: authHeaders,
        }),
        fetch(`${API_BASE_URL}/admin/courses`, {
          headers: authHeaders,
        }),
      ])

      if (tracksResponse.status === 401 || coursesResponse.status === 401) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      if (!tracksResponse.ok || !coursesResponse.ok) {
        throw new Error('Unable to load course management data.')
      }

      const tracksData: Track[] = await tracksResponse.json()
      const coursesData: Course[] = await coursesResponse.json()

      setTracks(tracksData)
      setCourses(coursesData)

      setCourseForm(previous => ({
        ...previous,
        learningTrackId:
          previous.learningTrackId || tracksData[0]?.id || '',
      }))

      if (selectedCourse) {
        const refreshedCourse = coursesData.find(
          course => course.id === selectedCourse.id
        )

        setSelectedCourse(refreshedCourse ?? null)
      }
    } catch (err) {
      handleApiError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the learning server.'
      )
    } finally {
      setLoading(false)
    }
  }, [user.accessToken, user.tokenType])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleCreateCourse = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_BASE_URL}/courses`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          ...courseForm,
          durationWeeks: Number(courseForm.durationWeeks),
        }),
      })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Unable to create course.')
      }

      const createdCourse: Course = await response.json()

      setSuccess(`Course "${createdCourse.title}" created successfully.`)
      setCourseForm({
        title: '',
        description: '',
        level: 'Beginner',
        durationWeeks: 4,
        learningTrackId: tracks[0]?.id || '',
      })
      setShowCreateForm(false)

      await loadData()
    } catch (err) {
      handleApiError(
        err instanceof Error ? err.message : 'Course creation failed.'
      )
    } finally {
      setSaving(false)
    }
  }

  const openModules = async (course: Course) => {
    setSelectedCourse(course)
    setSelectedModule(null)
    setModules([])
    setShowModuleForm(false)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${course.id}/modules`,
        { headers: authHeaders }
      )

      if (!response.ok) {
        throw new Error('Unable to load course modules.')
      }

      const data: CourseModule[] = await response.json()
      setModules(data)
    } catch (err) {
      handleApiError(
        err instanceof Error ? err.message : 'Unable to load modules.'
      )
    }
  }

  const handleCreateModule = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!selectedCourse) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${selectedCourse.id}/modules`,
        {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            ...moduleForm,
            sequenceNumber: Number(moduleForm.sequenceNumber),
          }),
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Unable to create module.')
      }

      const createdModule: CourseModule = await response.json()

      setSuccess(`Module "${createdModule.title}" created successfully.`)
      setModuleForm({
        title: '',
        description: '',
        sequenceNumber: modules.length + 2,
      })
      setShowModuleForm(false)

      await openModules(selectedCourse)
      await loadData()
    } catch (err) {
      handleApiError(
        err instanceof Error ? err.message : 'Module creation failed.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handlePublishCourse = async (course: Course) => {
    const confirmed = window.confirm(
      `Are you sure you want to publish "${course.title}"? It will become available in the learner course catalogue.`
    )

    if (!confirmed) return

    setPublishingCourseId(course.id)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${course.id}/publish`,
        {
          method: 'PATCH',
          headers: authHeaders,
        }
      )

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Unable to publish course.')
      }

      const publishedCourse: Course = await response.json()

      setSuccess(
        `"${publishedCourse.title}" has been published successfully.`
      )

      await loadData()
    } catch (err) {
      handleApiError(
        err instanceof Error ? err.message : 'Course publishing failed.'
      )
    } finally {
      setPublishingCourseId(null)
    }
  }

  const closeCourseDetails = () => {
    setSelectedCourse(null)
    setSelectedModule(null)
    setModules([])
    setShowModuleForm(false)
  }

  if (loading && courses.length === 0) {
    return (
      <section className="admin-course-management">
        <div className="admin-loading">
          <RefreshCw size={20} className="spin" />
          <span>Loading course management...</span>
        </div>
      </section>
    )
  }

  return (
    <section className="admin-course-management">
      <div className="admin-page-header">
        <div>
          <span className="admin-eyebrow">ADMIN WORKSPACE</span>
          <h1>Course Management</h1>
          <p>Create courses, organize modules and lessons, and publish learning content.</p>
        </div>

        <button
          className="admin-primary-button"
          onClick={() => {
            setShowCreateForm(!showCreateForm)
            setSuccess('')
            setError('')
          }}
        >
          <Plus size={18} />
          Create Course
        </button>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="admin-alert admin-alert-success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      {showCreateForm && (
        <div className="admin-form-card">
          <div className="admin-section-heading">
            <BookOpen size={20} />
            <h2>Create New Course</h2>
          </div>

          <form onSubmit={handleCreateCourse} className="admin-form">
            <label>
              Course Title
              <input
                required
                value={courseForm.title}
                onChange={event =>
                  setCourseForm({
                    ...courseForm,
                    title: event.target.value,
                  })
                }
                placeholder="Example: Core Java & Java 21"
              />
            </label>

            <label>
              Description
              <textarea
                required
                rows={3}
                value={courseForm.description}
                onChange={event =>
                  setCourseForm({
                    ...courseForm,
                    description: event.target.value,
                  })
                }
                placeholder="Describe the learning outcomes and course content."
              />
            </label>

            <div className="admin-form-row">
              <label>
                Learning Track
                <select
                  required
                  value={courseForm.learningTrackId}
                  onChange={event =>
                    setCourseForm({
                      ...courseForm,
                      learningTrackId: event.target.value,
                    })
                  }
                >
                  <option value="">Select a learning track</option>
                  {tracks.map(track => (
                    <option key={track.id} value={track.id}>
                      {track.title}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Level
                <select
                  value={courseForm.level}
                  onChange={event =>
                    setCourseForm({
                      ...courseForm,
                      level: event.target.value,
                    })
                  }
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>

              <label>
                Duration (Weeks)
                <input
                  type="number"
                  min="1"
                  required
                  value={courseForm.durationWeeks}
                  onChange={event =>
                    setCourseForm({
                      ...courseForm,
                      durationWeeks: Number(event.target.value),
                    })
                  }
                />
              </label>
            </div>

            <div className="admin-form-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-primary-button"
                disabled={saving}
              >
                {saving ? 'Creating...' : 'Create Course'}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedCourse ? (
        <div className="admin-form-card admin-module-panel">
          <div className="admin-section-heading">
            <button
              className="admin-back-button"
              onClick={closeCourseDetails}
            >
              ← Back to Courses
            </button>
          </div>

          <div className="admin-course-detail-heading">
            <div>
              <span className="admin-eyebrow">COURSE CURRICULUM</span>
              <h2>{selectedCourse.title}</h2>
              <p>{selectedCourse.description}</p>
            </div>

            <span
              className={`admin-status ${
                selectedCourse.status === 'PUBLISHED'
                  ? 'published'
                  : 'draft'
              }`}
            >
              {selectedCourse.status}
            </span>
          </div>

          <div className="admin-section-heading admin-module-heading">
            <div>
              <Layers size={20} />
              <h3>Course Modules</h3>
            </div>

            <button
              className="admin-primary-button"
              onClick={() => {
                setShowModuleForm(!showModuleForm)
                setModuleForm({
                  title: '',
                  description: '',
                  sequenceNumber: modules.length + 1,
                })
              }}
            >
              <Plus size={17} />
              Add Module
            </button>
          </div>

          {showModuleForm && (
            <form
              onSubmit={handleCreateModule}
              className="admin-form admin-inline-form"
            >
              <label>
                Module Title
                <input
                  required
                  value={moduleForm.title}
                  onChange={event =>
                    setModuleForm({
                      ...moduleForm,
                      title: event.target.value,
                    })
                  }
                  placeholder="Example: Java Fundamentals and OOP"
                />
              </label>

              <label>
                Description
                <textarea
                  rows={2}
                  value={moduleForm.description}
                  onChange={event =>
                    setModuleForm({
                      ...moduleForm,
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe this module."
                />
              </label>

              <label>
                Sequence Number
                <input
                  type="number"
                  min="1"
                  required
                  value={moduleForm.sequenceNumber}
                  onChange={event =>
                    setModuleForm({
                      ...moduleForm,
                      sequenceNumber: Number(event.target.value),
                    })
                  }
                />
              </label>

              <div className="admin-form-actions">
                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={() => setShowModuleForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Module'}
                </button>
              </div>
            </form>
          )}

          {modules.length === 0 ? (
            <div className="admin-empty-state">
              <Layers size={28} />
              <h3>No modules added yet</h3>
              <p>Add the first module to start building this course.</p>
            </div>
          ) : (
            <div className="admin-module-list">
              {modules.map(module => (
                <div className="admin-module-card" key={module.id}>
                  <div className="admin-module-info">
                    <span className="admin-module-number">
                      {String(module.sequenceNumber).padStart(2, '0')}
                    </span>
                    <div>
                      <h4>{module.title}</h4>
                      <p>
                        {module.lessonCount} lesson
                        {module.lessonCount === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  <button
                    className="admin-secondary-button"
                    onClick={() =>
                      setSelectedModule(
                        selectedModule?.id === module.id ? null : module
                      )
                    }
                  >
                    {selectedModule?.id === module.id
                      ? 'Close Lessons'
                      : 'Manage Lessons'}
                    {selectedModule?.id === module.id ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>

                  {selectedModule?.id === module.id && (
                    <div className="admin-lesson-container">
                      <LessonManagement
                        moduleId={module.id}
                        user={user}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="admin-course-list-section">
          <div className="admin-list-heading">
            <div>
              <h2>All Courses</h2>
              <p>Manage drafts and published learning content.</p>
            </div>

            <button
              className="admin-secondary-button"
              onClick={() => void loadData()}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          <div className="admin-course-stats">
            <div className="admin-stat-card">
              <span>Total Courses</span>
              <strong>{courses.length}</strong>
            </div>
            <div className="admin-stat-card">
              <span>Drafts</span>
              <strong>
                {courses.filter(course => course.status === 'DRAFT').length}
              </strong>
            </div>
            <div className="admin-stat-card">
              <span>Published</span>
              <strong>
                {
                  courses.filter(course => course.status === 'PUBLISHED')
                    .length
                }
              </strong>
            </div>
          </div>

          {courses.length === 0 ? (
            <div className="admin-empty-state">
              <BookOpen size={30} />
              <h3>No courses available</h3>
              <p>Create your first course to get started.</p>
            </div>
          ) : (
            <div className="admin-course-grid">
              {courses.map(course => (
                <article className="admin-course-card" key={course.id}>
                  <div className="admin-course-card-top">
                    <span className="admin-course-icon">
                      <BookOpen size={21} />
                    </span>

                    <span
                      className={`admin-status ${
                        course.status === 'PUBLISHED'
                          ? 'published'
                          : 'draft'
                      }`}
                    >
                      {course.status}
                    </span>
                  </div>

                  <h3>{course.title}</h3>
                  <p className="admin-course-description">
                    {course.description}
                  </p>

                  <div className="admin-course-meta">
                    <span>{course.learningTrackTitle}</span>
                    <span>{course.level}</span>
                    <span>{course.durationWeeks} weeks</span>
                    <span>{course.moduleCount} modules</span>
                  </div>

                  <div className="admin-course-actions">
                    <button
                      className="admin-secondary-button"
                      onClick={() => void openModules(course)}
                    >
                      <Layers size={16} />
                      Manage Modules
                    </button>

                    {course.status === 'DRAFT' ? (
                      <button
                        className="admin-publish-button"
                        onClick={() => void handlePublishCourse(course)}
                        disabled={publishingCourseId === course.id}
                      >
                        <Send size={16} />
                        {publishingCourseId === course.id
                          ? 'Publishing...'
                          : 'Publish Course'}
                      </button>
                    ) : (
                      <span className="published-status">
                        <CheckCircle size={16} />
                        Published
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default AdminCourseManagement
