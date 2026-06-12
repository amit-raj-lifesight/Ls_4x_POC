import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'

interface LoginPageProps {
  onSuccess: () => void
}

export default function LoginPage({ onSuccess }: LoginPageProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tab, setTab] = useState<'signin' | 'create'>('signin')
  const { login, isLoading, error, clearError, user } = useAuthStore()

  useEffect(() => {
    if (user) onSuccess()
  }, [user, onSuccess])

  useEffect(() => {
    clearError()
  }, [email, password])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    await login(email, password)
  }

  const features = [
    'Causal attribution + incrementality measurement',
    'AI agents that surface decisions, not just data',
    'Scenario simulation before committing budget',
    'Autonomous action with human-governed approvals',
  ]

  return (
    <div className="login-root">
      <style>{`

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .login-root {
          min-height: 100vh;
          background: #030609;
          display: grid;
          grid-template-columns: 1fr 420px;
          font-family: var(--font-sans);
          color: #e2e8f0;
          position: relative;
          overflow: hidden;
        }

        /* Grid overlay */
        .login-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(0,188,188,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,188,188,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
          z-index: 0;
        }

        /* Ambient glow */
        .login-root::after {
          content: '';
          position: fixed;
          top: -20%;
          left: -10%;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(0,188,188,0.08) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        /* LEFT PANEL */
        .left-panel {
          position: relative;
          z-index: 1;
          padding: 40px 56px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .logo {
          font-family: var(--font-display);
          font-size: var(--text-xl);
          font-weight: 700;
          letter-spacing: -0.5px;
          color: #f8fafc;
        }

        .hero {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          max-width: 640px;
        }

        .hero-label {
          font-size: var(--text-sm);
          letter-spacing: 0.15em;
          color: #00bcbc;
          text-transform: uppercase;
          margin-bottom: 24px;
          opacity: 0.8;
        }

        .hero-title {
          font-family: var(--font-display);
          font-size: clamp(28px, 3.5vw, 44px);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -1.5px;
          color: #f8fafc;
          margin-bottom: 20px;
        }

        .hero-subtitle {
          font-size: var(--text-md);
          color: #64748b;
          line-height: 1.7;
          margin-bottom: 48px;
          max-width: 480px;
        }

        .features {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 14px;
          font-size: var(--text-base);
          color: #94a3b8;
        }

        .feature-dot {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(0, 188, 188, 0.15);
          border: 1px solid rgba(0, 188, 188, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .feature-dot svg {
          width: 10px;
          height: 10px;
          stroke: #00bcbc;
          fill: none;
          stroke-width: 2.5;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .bottom-badge {
          font-size: var(--text-sm);
          color: #334155;
          letter-spacing: 0.05em;
        }

        /* DIVIDER */
        .panel-divider {
          position: relative;
          z-index: 1;
          width: 1px;
          background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.06) 30%, rgba(255,255,255,0.06) 70%, transparent);
        }

        /* RIGHT PANEL */
        .right-panel {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 48px 40px;
          background: rgba(8, 14, 24, 0.8);
          backdrop-filter: blur(20px);
        }

        /* TAB SWITCHER */
        .tab-switcher {
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 8px;
          padding: 3px;
          margin-bottom: 36px;
        }

        .tab-btn {
          padding: 9px 16px;
          
          font-size: var(--text-base);
          font-weight: 500;
          background: none;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
          color: #475569;
          letter-spacing: 0.02em;
        }

        .tab-btn.active {
          background: rgba(255,255,255,0.06);
          color: #e2e8f0;
        }

        .form-header {
          margin-bottom: 32px;
        }

        .form-title {
          font-family: var(--font-display);
          font-size: 22px;
          font-weight: 700;
          color: #f8fafc;
          margin-bottom: 6px;
          letter-spacing: -0.5px;
        }

        .form-subtitle {
          font-size: var(--text-base);
          color: #475569;
        }

        .form-group {
          margin-bottom: 18px;
        }

        .form-label {
          display: block;
          font-size: var(--text-sm);
          color: #64748b;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .form-input {
          width: 100%;
          padding: 12px 16px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          
          font-size: var(--text-md);
          color: #e2e8f0;
          outline: none;
          transition: all 0.2s ease;
          letter-spacing: 0.02em;
        }

        .form-input::placeholder { color: #334155; }

        .form-input:focus {
          border-color: rgba(0, 188, 188, 0.4);
          background: rgba(0, 188, 188, 0.03);
          box-shadow: 0 0 0 3px rgba(0, 188, 188, 0.06);
        }

        .form-input.error-input {
          border-color: rgba(239, 68, 68, 0.4);
        }

        .error-msg {
          margin-top: 8px;
          font-size: var(--text-sm);
          color: #ef4444;
          letter-spacing: 0.02em;
        }

        .submit-btn {
          width: 100%;
          padding: 13px 24px;
          background: #00bcbc;
          border: none;
          border-radius: 8px;
          
          font-size: var(--text-md);
          font-weight: 500;
          color: #030609;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s ease;
          letter-spacing: 0.05em;
          margin-top: 24px;
        }

        .submit-btn:hover:not(:disabled) {
          background: #00d4d4;
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(0, 188, 188, 0.25);
        }

        .submit-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(3, 6, 9, 0.3);
          border-top-color: #030609;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .arrow-icon {
          transition: transform 0.2s ease;
        }
        .submit-btn:hover .arrow-icon {
          transform: translateX(3px);
        }

        @media (max-width: 900px) {
          .login-root { grid-template-columns: 1fr; }
          .panel-divider { display: none; }
          .left-panel { padding: 32px 24px; min-height: auto; }
          .right-panel { padding: 32px 24px; }
        }
      `}</style>

      {/* Left Marketing Panel */}
      <div className="left-panel">
        <div className="logo">lifesight</div>

        <div className="hero">
          <div className="hero-label">Commercial Intelligence</div>
          <h1 className="hero-title">AI-native commercial decision intelligence</h1>
          <p className="hero-subtitle">
            Detect signals, run simulations, and take confident action — across price, promotion, and media.
          </p>

          <ul className="features">
            {features.map((f, i) => (
              <li key={i} className="feature-item">
                <span className="feature-dot">
                  <svg viewBox="0 0 12 12">
                    <polyline points="2,6 5,9 10,3" />
                  </svg>
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="bottom-badge">Built for enterprise consumer brands with $100M+ GMV</div>
      </div>

      <div className="panel-divider" />

      {/* Right Auth Panel */}
      <div className="right-panel">
        <div className="tab-switcher">
          <button
            className={`tab-btn ${tab === 'signin' ? 'active' : ''}`}
            onClick={() => setTab('signin')}
          >
            Sign in
          </button>
          <button
            className={`tab-btn ${tab === 'create' ? 'active' : ''}`}
            onClick={() => setTab('create')}
          >
            Create account
          </button>
        </div>

        <div className="form-header">
          <div className="form-title">Welcome back</div>
          <div className="form-subtitle">Sign in to your Lifesight workspace</div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Business email</label>
            <input
              type="email"
              className={`form-input ${error ? 'error-input' : ''}`}
              placeholder="you@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className={`form-input ${error ? 'error-input' : ''}`}
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            {error && <div className="error-msg">⚠ {error}</div>}
          </div>

          <button type="submit" className="submit-btn" disabled={isLoading || !email || !password}>
            {isLoading ? (
              <>
                <span className="spinner" />
                Authenticating...
              </>
            ) : (
              <>
                Sign in
                <span className="arrow-icon">→</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
