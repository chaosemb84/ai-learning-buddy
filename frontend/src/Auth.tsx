
import { useState } from 'react'
import { Sparkles, Eye, EyeOff, ArrowRight } from 'lucide-react'
import './Auth.css'

type AuthUser = {
  id: string
  fullName: string
  email: string
  role: string
  accessToken: string
  tokenType: string
}

type AuthProps = {
  onLogin: (user: AuthUser) => void
}

export default function Auth({ onLogin }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    const endpoint =
      mode === 'login' ? '/api/auth/login' : '/api/auth/register'

    const payload =
      mode === 'login'
        ? { email, password }
        : { fullName, email, password }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const contentType = response.headers.get('content-type') ?? ''
        const data = contentType.includes('json')
          ? await response.json()
          : { message: (await response.text()).trim() }

        throw new Error(data.error || data.message || 'Authentication failed')
      }

      const data = await response.json()

      if (mode === 'register') {
        setSuccess('Account created successfully! Please sign in.')
        setMode('login')
        setPassword('')
        return
      }

      onLogin(data as AuthUser)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the server.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Sparkles size={25} />
          </div>
          <div>
            <h2>Learning Buddy</h2>
            <span>AI-POWERED DEVELOPER LEARNING</span>
          </div>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">YOUR LEARNING JOURNEY STARTS HERE</span>
          <h1>
            {mode === 'login' ? 'Welcome back.' : 'Create your account.'}
          </h1>
          <p>
            {mode === 'login'
              ? 'Sign in and continue building your developer skills.'
              : 'Join your AI-powered developer learning community.'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => {
              setMode('login')
              setError('')
              setSuccess('')
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'active' : ''}
            onClick={() => {
              setMode('register')
              setError('')
              setSuccess('')
            }}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <div className="auth-field">
              <label htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={event => setFullName(event.target.value)}
                maxLength={100}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={event => setEmail(event.target.value)}
              maxLength={150}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="password-input">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={
                  mode === 'register'
                    ? 'At least 8 characters'
                    : 'Enter your password'
                }
                value={password}
                onChange={event => setPassword(event.target.value)}
                minLength={mode === 'register' ? 8 : undefined}
                maxLength={72}
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}
          {success && <div className="auth-success">{success}</div>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign in to Learning Buddy'
                : 'Create my account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-footer">
          <Sparkles size={14} />
          Learn smarter. Build faster. Grow continuously.
        </div>
      </div>
    </div>
  )
}
