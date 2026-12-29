import { useState, type FormEvent, type ReactNode } from 'react'
import hawkinsBackground from '../assets/Hawkins High Beneath the Red Storm.png'

type LandingProps = {
  onEnter: () => void
  onContinueRegistration: () => void
  onPreviewApproved: () => void
  initialMode?: GatewayMode
  themeControl?: ReactNode
}

type GatewayMode = 'login' | 'register'

export function Landing({
  onEnter,
  onContinueRegistration,
  onPreviewApproved,
  initialMode = 'login',
  themeControl,
}: LandingProps) {
  const [mode, setMode] = useState<GatewayMode>(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [formMessage, setFormMessage] = useState('')

  function changeMode(nextMode: GatewayMode) {
    setMode(nextMode)
    setFormMessage('')
    setShowPassword(false)
  }

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormMessage(
      'Sign-in is not connected in this preview. No account was accessed.',
    )
  }

  function continueRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onContinueRegistration()
  }

  return (
    <main className="gateway cinematic-gateway">
      <div
        className="cinematic-backdrop"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(7, 9, 13, 0.34) 0%, rgba(7, 9, 13, 0.12) 42%, rgba(7, 9, 13, 0.28) 100%), linear-gradient(0deg, rgba(6, 8, 11, 0.48) 0%, transparent 42%, rgba(7, 10, 15, 0.12) 100%), url("${hawkinsBackground}")`,
        }}
        aria-hidden="true"
      />
      <div className="cinematic-vignette" aria-hidden="true" />
      <header className="gateway-header cinematic-header">
        <a className="gateway-brand" href="#welcome" aria-label="Hawkins Club home">
          <span className="gateway-brand-mark" aria-hidden="true">H</span>
          <span className="cinematic-wordmark">The Hawkins Club</span>
        </a>
        <div className="gateway-preview-actions">
          {themeControl}
          <button className="preview-link" type="button" onClick={onEnter}>
            <span className="preview-link-light" aria-hidden="true" />
            Member preview <span aria-hidden="true">↗</span>
          </button>
          <button
            className="preview-link approved-preview-link"
            type="button"
            aria-label="Development demo: Preview Approved Welcome"
            onClick={onPreviewApproved}
          >
            Preview Approved Welcome
          </button>
        </div>
      </header>

      <div className="gateway-layout cinematic-layout" id="welcome">
        <section className="gateway-story cinematic-story" aria-labelledby="gateway-title">
          <div className="story-copy cinematic-story-copy">
            <p className="gateway-eyebrow cinematic-kicker">
              <span className="signal-marker" aria-hidden="true" />
              Hawkins, Indiana <span className="kicker-divider">/</span> Est. 1983
            </p>
            <h1 id="gateway-title">
              <span className="welcome-line">WELCOME TO</span>
              <span className="hawkins-line">THE HAWKINS</span>
              <span className="club-line">CLUB</span>
            </h1>
            <p className="story-description">
              Same campus. Stranger experiences.
            </p>
            <div className="transmission" aria-hidden="true">
              <span className="transmission-line" />
              <span className="transmission-bulb" />
              <span className="transmission-line short" />
              <span className="transmission-label">STAY CLOSE TO THE SIGNAL</span>
            </div>
            <div className="story-note">
              <span className="status-light" aria-hidden="true" />
              A private community for verified students
            </div>
          </div>
        </section>

        <section className="gateway-panel cinematic-panel" aria-label="Member access">
          <div className="gateway-panel-heading">
            <p className="gateway-eyebrow panel-kicker">
              <span className="panel-kicker-line" />
              {mode === 'login' ? 'Members only' : 'New to Hawkins'}
            </p>
            <h2>{mode === 'login' ? 'Member access' : 'Join the club'}</h2>
            <p>
              {mode === 'login'
                ? 'Good to have you back. Sign in to continue.'
                : 'Start your student application. Your email does not need to be a college address.'}
            </p>
          </div>

          <div className="gateway-tabs" role="group" aria-label="Access type">
            <button
              type="button"
              className={mode === 'login' ? 'gateway-tab active' : 'gateway-tab'}
              aria-pressed={mode === 'login'}
              onClick={() => changeMode('login')}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'gateway-tab active' : 'gateway-tab'}
              aria-pressed={mode === 'register'}
              onClick={() => changeMode('register')}
            >
              Register
            </button>
          </div>

          {mode === 'login' ? (
            <form
              className="gateway-form"
              aria-label="Member sign in"
              onSubmit={submitLogin}
            >
              <label className="gateway-field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </label>
              <label className="gateway-field">
                <span>Password</span>
                <span className="password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </span>
              </label>
              <button className="gateway-submit" type="submit">
                <span>ENTER HAWKINS</span><span aria-hidden="true">→</span>
              </button>
              {formMessage ? (
                <p className="gateway-message" role="alert">{formMessage}</p>
              ) : null}
              <p className="gateway-form-note">
                Email verification and membership approval are separate steps.
              </p>
            </form>
          ) : (
            <form
              className="gateway-form"
              aria-label="Student registration"
              onSubmit={continueRegistration}
            >
              <div className="gateway-form-grid">
                <label className="gateway-field">
                  <span>Full name</span>
                  <input
                    type="text"
                    name="fullName"
                    autoComplete="name"
                    placeholder="Your name"
                    required
                  />
                </label>
                <label className="gateway-field">
                  <span>Username</span>
                  <input
                    type="text"
                    name="username"
                    autoComplete="username"
                    placeholder="Choose a username"
                    required
                  />
                </label>
              </div>
              <label className="gateway-field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Any email address"
                  required
                />
              </label>
              <label className="gateway-field">
                <span>Password</span>
                <span className="password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="new-password"
                    placeholder="Create a password"
                    required
                    minLength={8}
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </span>
              </label>
              <label className="gateway-field">
                <span>VTU USN</span>
                <input
                  type="text"
                  name="usn"
                  autoComplete="off"
                  placeholder="e.g. 1KN23EC024"
                  pattern="[A-Za-z0-9]{10}"
                  title="Enter a 10-character alphanumeric USN."
                  required
                />
                <small>Format check only; student authenticity is reviewed separately.</small>
              </label>
              <div className="gateway-form-grid">
                <label className="gateway-field">
                  <span>Branch</span>
                  <input
                    type="text"
                    name="branch"
                    autoComplete="organization-title"
                    placeholder="Your branch"
                    required
                  />
                </label>
                <label className="gateway-field">
                  <span>Current semester</span>
                  <select name="semester" defaultValue="" required>
                    <option value="" disabled>Select semester</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((semester) => (
                      <option key={semester} value={semester}>
                        Semester {semester}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button className="gateway-submit" type="submit">
                <span>CONTINUE TO VIBE CHECK</span><span aria-hidden="true">→</span>
              </button>
              {formMessage ? (
                <p className="gateway-message" role="status">{formMessage}</p>
              ) : null}
              <p className="gateway-form-note">
                Preview only: these details stay in this form and are not sent or saved. No account or application is created.
              </p>
            </form>
          )}

          <div className="gateway-preview-note">
            <span className="preview-dot" aria-hidden="true" />
            Preview only · Registration and authentication are not connected to a backend
          </div>
        </section>
      </div>

      <footer className="gateway-footer">
        <span>The Hawkins Club</span>
        <span>Keep your radio close.</span>
      </footer>
    </main>
  )
}
