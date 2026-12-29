
import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, RefreshCw, FileText } from 'lucide-react'
import './LessonManagement.css'

type AuthUser = {
  accessToken: string
  tokenType: string
}

type Lesson = {
  id: string
  title: string
  description: string
  content: string
  contentType: string
  durationMinutes: number
  sequenceNumber: number
  preview: boolean
}

type LessonManagementProps = {
  moduleId: string
  moduleTitle: string
  user: AuthUser
}

const API_BASE_URL =
  'https://ubiquitous-space-tribble-66769r9wv5h56xw-8080.app.github.dev'

export default function LessonManagement({
  moduleId,
  moduleTitle,
  user,
}: LessonManagementProps) {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [content, setContent] = useState('')
  const [contentType, setContentType] = useState('ARTICLE')
  const [durationMinutes, setDurationMinutes] = useState(15)
  const [sequenceNumber, setSequenceNumber] = useState(1)
  const [preview, setPreview] = useState(false)

  const headers = {
    Authorization: `${user.tokenType} ${user.accessToken}`,
    'Content-Type': 'application/json',
  }

  const loadLessons = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/modules/${moduleId}/lessons`,
        {
          method: 'GET',
          headers,
        }
      )

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Your session has expired. Please log in again.')
        }

        if (response.status === 403) {
          throw new Error('You do not have permission to view these lessons.')
        }

        throw new Error('Unable to load lessons.')
      }

      const data: Lesson[] = await response.json()

      setLessons(data)
      setSequenceNumber(
        data.length > 0
          ? Math.max(...data.map((lesson) => lesson.sequenceNumber)) + 1
          : 1
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load lessons.'
      )
    } finally {
      setLoading(false)
    }
  }, [moduleId, user.accessToken, user.tokenType])

  useEffect(() => {
    void loadLessons()
  }, [loadLessons])

  async function handleCreateLesson(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/modules/${moduleId}/lessons`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            title,
            description,
            content,
            contentType,
            durationMinutes,
            sequenceNumber,
            preview,
          }),
        }
      )

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Your session has expired. Please log in again.')
        }

        if (response.status === 403) {
          throw new Error('You do not have permission to create lessons.')
        }

        throw new Error(
          result?.message ||
          result?.reason ||
          'Unable to create lesson.'
        )
      }

      setSuccess(`Lesson "${title}" added successfully.`)

      setTitle('')
      setDescription('')
      setContent('')
      setContentType('ARTICLE')
      setDurationMinutes(15)
      setPreview(false)

      await loadLessons()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create lesson.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="lesson-management">
      <div className="lesson-management-heading">
        <div>
          <h3>Lesson Management</h3>
          <p>{moduleTitle}</p>
        </div>

        <button
          type="button"
          className="admin-manage-button"
          onClick={() => void loadLessons()}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}
      {success && <div className="admin-success">{success}</div>}

      <div className="lesson-management-grid">
        <section className="lesson-form-panel">
          <h4>
            <Plus size={17} />
            Add New Lesson
          </h4>

          <form onSubmit={handleCreateLesson}>
            <label>Lesson Title</label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Introduction to Java"
              required
            />

            <label>Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Brief lesson description..."
              rows={3}
              required
            />

            <label>Lesson Content</label>
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Enter lesson content..."
              rows={7}
              required
            />

            <label>Content Type</label>
            <select
              value={contentType}
              onChange={(event) => setContentType(event.target.value)}
            >
              <option value="ARTICLE">Article</option>
              <option value="VIDEO">Video</option>
              <option value="QUIZ">Quiz</option>
              <option value="CODE">Coding Exercise</option>
            </select>

            <div className="lesson-form-row">
              <div>
                <label>Duration (Minutes)</label>
                <input
                  type="number"
                  min="1"
                  value={durationMinutes}
                  onChange={(event) =>
                    setDurationMinutes(Number(event.target.value))
                  }
                  required
                />
              </div>

              <div>
                <label>Sequence Number</label>
                <input
                  type="number"
                  min="1"
                  value={sequenceNumber}
                  onChange={(event) =>
                    setSequenceNumber(Number(event.target.value))
                  }
                  required
                />
              </div>
            </div>

            <label className="lesson-preview-toggle">
              <input
                type="checkbox"
                checked={preview}
                onChange={(event) => setPreview(event.target.checked)}
              />
              Allow learners to preview this lesson
            </label>

            <button
              type="submit"
              className="admin-primary-button"
              disabled={saving}
            >
              <Plus size={16} />
              {saving ? 'Saving Lesson...' : 'Add Lesson'}
            </button>
          </form>
        </section>

        <section className="lesson-list-panel">
          <h4>
            <FileText size={17} />
            Existing Lessons
          </h4>

          {loading ? (
            <p>Loading lessons...</p>
          ) : lessons.length === 0 ? (
            <p>No lessons added to this module yet.</p>
          ) : (
            <div className="lesson-list">
              {lessons
                .slice()
                .sort((a, b) => a.sequenceNumber - b.sequenceNumber)
                .map((lesson) => (
                  <div className="lesson-item" key={lesson.id}>
                    <div className="lesson-number">
                      {lesson.sequenceNumber}
                    </div>

                    <div className="lesson-item-content">
                      <strong>{lesson.title}</strong>
                      <p>{lesson.description}</p>

                      <div className="lesson-meta">
                        <span>{lesson.contentType}</span>
                        <span>{lesson.durationMinutes} min</span>

                        {lesson.preview && (
                          <span className="lesson-preview">
                            Preview
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
