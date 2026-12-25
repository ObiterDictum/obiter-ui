import { useState } from 'react'
import { Button, Input, ObiterMark, ThemeToggle } from '@obiter/ui'

export function EmbedHostSampleComposition() {
  const [signedIn, setSignedIn] = useState(false)
  const [email, setEmail] = useState('alex.morgan@harbourview.example')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  function signIn() {
    if (!email.trim() || !password) {
      setError('Enter the synthetic email and password to continue.')
      return
    }
    setError(null)
    setSignedIn(true)
  }

  return (
    <div className="ob-embed-host">
      <header className="ob-embed-host__topbar">
        <div className="ob-embed-host__brand">
          <span aria-hidden className="ob-embed-host__mark">
            <ObiterMark title="" />
          </span>
          <div>
            <p className="ob-embed-host__title">Obiter host sample</p>
            <p className="ob-embed-host__subtitle">
              Synthetic reference integration · not a real client workspace
            </p>
          </div>
        </div>
        <div className="ob-embed-host__account">
          {signedIn ? (
            <span className="ob-embed-host__name">
              Alex Morgan · Harbourview Legal LLP
            </span>
          ) : null}
          <ThemeToggle />
          {signedIn ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setSignedIn(false)}
            >
              Sign out
            </Button>
          ) : null}
        </div>
      </header>

      <main className="ob-embed-host__main">
        {signedIn ? (
          <section
            aria-labelledby="embed-signed-in"
            className="ob-embed-host__embedded"
          >
            <h1 id="embed-signed-in" className="ob-settings-section-title">
              Redact embedded in a host workspace
            </h1>
            <p className="ob-settings-muted">
              The host keeps its own session and passes the signed-in member and
              capabilities to the embedded Redact module. This synthetic panel
              shows the host wrapper only.
            </p>
            <div className="ob-embed-host__placeholder">
              Embedded Redact module placeholder · synthetic
            </div>
            <div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setSignedIn(false)}
              >
                Return to synthetic host sign-in
              </Button>
            </div>
          </section>
        ) : (
          <section
            aria-labelledby="embed-sign-in"
            className="ob-embed-host__signin"
          >
            <span aria-hidden className="ob-embed-host__signin-icon">
              <ObiterMark title="" />
            </span>
            <h1 id="embed-sign-in" className="ob-auth__title">
              Sign in to the synthetic host
            </h1>
            <p className="ob-embed-host__copy">
              This local sample host has its own server-side sessions. It exists
              to prove how the embeddable Redact module fits an authenticated
              host. Use any synthetic details to preview the wrapper.
            </p>
            <form
              className="ob-embed-host__form"
              onSubmit={(event) => {
                event.preventDefault()
                signIn()
              }}
              noValidate
            >
              <Input
                label="Email address"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              {error ? (
                <p role="alert" className="ob-settings-error">
                  {error}
                </p>
              ) : null}
              <div className="ob-embed-host__actions">
                <Button type="submit">Sign in</Button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  )
}
