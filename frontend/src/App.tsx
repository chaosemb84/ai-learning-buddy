
import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard,
  BookOpen,
  Route,
  Code2,
  ClipboardCheck,
  Users,
  Bot,
  Search,
  Bell,
  Flame,
  Clock3,
  ArrowUpRight,
  Play,
  ChevronRight,
  Sparkles,
} from 'lucide-react'

import Auth from './Auth'
import './App.css'
import AdminCourseManagement from './AdminCourseManagement'

type Track = {
  id: string
  title: string
  category: string
  level: string
  duration: string
  description: string
  progress: number
  icon: string
  accent: string
}

type AuthUser = {
  id: string
  fullName: string
  email: string
  role: string
  accessToken: string
  tokenType: string
}

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My Learning', icon: BookOpen },
  { label: 'Learning Paths', icon: Route },
  { label: 'Practice Lab', icon: Code2 },
  { label: 'Assessments', icon: ClipboardCheck },
  { label: 'Instructor Hub', icon: Users },
  { label: 'AI Tutor', icon: Bot },
]

function getInitials(fullName: string) {
  return fullName
    .trim()
    .split(/\s+/)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function Dashboard({
  user,
  onLogout,
}: {
  user: AuthUser
  onLogout: () => void
}) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('Self-paced')
  const [activeNav, setActiveNav] = useState('Overview')
  const [search, setSearch] = useState('')

  useEffect(() => {
  fetch('/api/tracks', {
    method: 'GET',
    headers: {
      Authorization: `${user.tokenType} ${user.accessToken}`,
      'Content-Type': 'application/json',
    },
  })
    .then(response => {
      if (response.status === 401 || response.status === 403) {
        onLogout()
        throw new Error('Your session has expired. Please sign in again.')
      }

      if (!response.ok) {
        throw new Error('Unable to load learning tracks.')
      }

      return response.json()
    })
    .then(data => setTracks(data))
    .catch(error => {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to connect to the learning server.'
      )
    })
    .finally(() => setLoading(false))
}, [user.accessToken, user.tokenType, onLogout])

  const filteredTracks = useMemo(
    () =>
      tracks.filter(track =>
        `${track.title} ${track.category}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [tracks, search]
  )

  const completed = tracks.filter(
    track => track.progress === 100
  ).length

  const inProgress = tracks.filter(
    track => track.progress > 0 && track.progress < 100
  ).length

  return (
    <div className="app-shell">
      {/* Sidebar */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={23} />
          </div>

          <div>
            <h2>Learning Buddy</h2>
            <span>AI LEARNING PLATFORM</span>
          </div>
        </div>

        <div className="nav-heading">WORKSPACE</div>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activeNav === item.label ? 'active' : ''
                }`}
                onClick={() => setActiveNav(item.label)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.label === 'AI Tutor' && (
                  <span className="new-tag">AI</span>
                )}
              </button>
            )
          })}
          {user.role === 'ADMIN' && (
  <button
    className={`nav-item ${
      activeNav === 'Course Management' ? 'active' : ''
    }`}
    onClick={() => setActiveNav('Course Management')}
  >
    <BookOpen size={19} />
    <span>Course Management</span>
  </button>
)}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={20} />
            <h3>Your AI learning journey starts here.</h3>
            <p>
              Learn smarter. Build faster.
              Grow continuously.
            </p>
          </div>

          <div className="profile">
            <div className="avatar">
              {getInitials(user.fullName)}
            </div>

            <div>
              <strong>{user.fullName}</strong>
              <span>{user.role}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace
            <ChevronRight size={15} />
            {activeNav}
          </div>

          <div className="top-actions">
            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="avatar small">
              {getInitials(user.fullName)}
            </div>

            <button
              className="logout-button"
              onClick={onLogout}
            >
              Sign out
            </button>
          </div>
        </header>
        {activeNav === 'Course Management' && user.role === 'ADMIN' ? (
          <AdminCourseManagement user={user} />
        ) : (
          <>
        {/* Welcome section */}

        <section className="welcome-section">
          <div>
            <div className="eyebrow">
              <Sparkles size={15} />
              YOUR PERSONAL AI LEARNING SPACE
            </div>

            <h1>
              Learn. Practice. <span>Master.</span>
            </h1>

            <p>
              Build your skills with personalized learning
              paths and your AI-powered learning companion.
            </p>
          </div>

          <div className="mode-selector">
            <span>LEARNING MODE</span>

            <div className="mode-buttons">
              {['Self-paced', 'Instructor-led'].map(item => (
                <button
                  key={item}
                  className={mode === item ? 'selected' : ''}
                  onClick={() => setMode(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Statistics */}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <BookOpen size={21} />
            </div>

            <span>Available tracks</span>
            <strong>{tracks.length}</strong>
            <small>Technology learning paths</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <Play size={21} />
            </div>

            <span>In progress</span>
            <strong>{inProgress}</strong>
            <small>Tracks you've started</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <ClipboardCheck size={21} />
            </div>

            <span>Completed</span>
            <strong>{completed}</strong>
            <small>Tracks mastered</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Flame size={21} />
            </div>

            <span>Learning streak</span>
            <strong>0 days</strong>
            <small>Start your first streak</small>
          </div>
        </section>

        {/* Learning tracks */}

        <section className="section-header">
          <div>
            <div className="eyebrow">
              GROW YOUR EXPERTISE
            </div>

            <h2>Explore learning tracks</h2>

            <p>
              Choose a technology and start building your skills.
            </p>
          </div>

          <label className="search-box">
            <Search size={18} />

            <input
              placeholder="Search technologies..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </label>
        </section>

        {loading && (
          <p className="status-message">
            Loading learning tracks...
          </p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && (
          <section className="tracks-grid">
            {filteredTracks.map(track => (
              <article
                className="track-card"
                key={track.id}
              >
                <div className="track-top">
                  <div className={`track-icon ${track.accent}`}>
                    {track.icon}
                  </div>

                  <span className="track-category">
                    {track.category}
                  </span>

                  <button
                    className="more-button"
                    aria-label="More options"
                  >
                    <ArrowUpRight size={19} />
                  </button>
                </div>

                <h3>{track.title}</h3>

                <p>{track.description}</p>

                <div className="track-meta">
                  <span>{track.level}</span>

                  <span>
                    <Clock3 size={14} />
                    {track.duration}
                  </span>
                </div>

                <div className="progress-label">
                  <span>Learning progress</span>
                  <strong>{track.progress}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${track.progress}%`,
                    }}
                  />
                </div>

                <button
                  className="start-button"
                  onClick={() =>
                    alert(`Next milestone: open ${track.title}`)
                  }
                >
                  {track.progress > 0
                    ? 'Continue learning'
                    : 'Start learning'}

                  <ChevronRight size={17} />
                </button>
              </article>
            ))}
          </section>
        )}

        {!loading && !error && filteredTracks.length === 0 && (
          <p className="status-message">
            No matching learning tracks found.
          </p>
        )}

        {/* AI Tutor banner */}

        <section className="ai-banner">
          <div className="ai-banner-icon">
            <Bot size={32} />
          </div>

          <div>
            <span>YOUR LEARNING COMPANION</span>

            <h2>
              Need help understanding a concept?
            </h2>

            <p>
              Your AI Tutor will help explain, practice
              and master difficult topics.
            </p>
          </div>

          <button onClick={() => setActiveNav('AI Tutor')}>
            Meet your AI Tutor
            <ArrowUpRight size={17} />
          </button>
        </section>

        <footer>
          AI Learning Buddy
          <span>•</span>
          Building better developers with AI.
        </footer>
         </>
        )}
      </main>
    </div>
  )
}

function App() {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const savedUser = sessionStorage.getItem('learningBuddyUser')

    if (!savedUser) {
      return null
    }

    try {
      const parsed = JSON.parse(savedUser) as AuthUser
      return parsed.accessToken ? parsed : null
    } catch {
      return null
    }
  })

  function handleLogin(authUser: AuthUser) {
    sessionStorage.setItem(
      'learningBuddyUser',
      JSON.stringify(authUser)
    )

    sessionStorage.setItem(
      'learningBuddyToken',
      authUser.accessToken
    )

    setUser(authUser)
  }

  function handleLogout() {
    sessionStorage.removeItem('learningBuddyUser')
    sessionStorage.removeItem('learningBuddyToken')
    setUser(null)
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />
  }

  return (
    <Dashboard
      user={user}
      onLogout={handleLogout}
    />
  )
}

export default App
