import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const createCoordinates = () => ({
  x: String(Math.floor(Math.random() * 1000)).padStart(3, '0'),
  y: String(Math.floor(Math.random() * 1000)).padStart(3, '0'),
})

function Unknown() {
  const [errorState, setErrorState] = useState('visible')
  const [isDeeper, setIsDeeper] = useState(false)
  const [coordinates, setCoordinates] = useState({ x: '005', y: '000' })

  useEffect(() => {
    const coordinateTimer = window.setInterval(() => {
      setCoordinates(createCoordinates())
    }, 1000)

    return () => window.clearInterval(coordinateTimer)
  }, [])

  const enterDeeperState = () => {
    setIsDeeper(true)
    setErrorState('visible')
  }

  return (
    <main className={`unknown-page${isDeeper ? ' is-deeper' : ''}`}>
      <Link to="/" className="unknown-back">
        ← ESC
      </Link>

      <div className="unknown-scanlines" aria-hidden="true"></div>
      <div className="unknown-checkerboard" aria-hidden="true"></div>

      <header className="unknown-header">
        <span className="unknown-number">05</span>
        <h1>UNKNOWN</h1>
        <p>???</p>
        <small>you were not supposed to find this</small>
      </header>

      <div className="unknown-warning unknown-warning-signal">NO SIGNAL</div>
      <div className="unknown-warning unknown-warning-look">DON'T LOOK BACK</div>
      <div className="unknown-warning unknown-warning-user">USER: UNKNOWN</div>
      <div className="unknown-warning unknown-warning-location">LOCATION: NULL</div>
      <div className="unknown-warning unknown-warning-time">TIME: --:--:--</div>
      <div className="unknown-warning unknown-warning-error">ERROR 05</div>
      <div className="unknown-warning unknown-warning-lost">CONNECTION LOST</div>
      <div className="unknown-warning unknown-warning-why">WHY ARE YOU HERE?</div>

      <section className="unknown-coordinate-panel" aria-label="Unstable coordinates">
        <span>COORDINATE FEED</span>
        <strong>X: {coordinates.x}</strong>
        <strong>Y: {coordinates.y}</strong>
        <strong>Z: NULL</strong>
      </section>

      <section className="unknown-status-panel" aria-label="System status">
        <h2>SYSTEM STATUS</h2>
        <p>SIGNAL: <span>14%</span></p>
        <p>MEMORY: <span>CORRUPTED</span></p>
        <p>ACCESS: <span>DENIED</span></p>
        <p>USER: <span>???</span></p>
      </section>

      <div className="unknown-portal-zone" aria-hidden="true">
        <div className="unknown-portal-radar"></div>
        <div className="unknown-portal-ring unknown-portal-ring-one"></div>
        <div className="unknown-portal-ring unknown-portal-ring-two"></div>
        <div className="unknown-portal-ring unknown-portal-ring-three"></div>
        <div className="unknown-portal-core"></div>
        <span className="unknown-portal-label">[ ENTRY POINT // NULL ]</span>
      </div>

      <div className="unknown-silhouette" aria-hidden="true">
        <span className="unknown-silhouette-head"></span>
        <span className="unknown-silhouette-eye unknown-silhouette-eye-left"></span>
        <span className="unknown-silhouette-eye unknown-silhouette-eye-right"></span>
        <span className="unknown-silhouette-body"></span>
      </div>

      {errorState !== 'hidden' && (
        <section className="unknown-error-window" aria-label="Unknown system error">
          <div className="unknown-error-titlebar">
            <span>UNKNOWN.EXE</span>
            <span className="unknown-error-controls" aria-hidden="true">_ □ ×</span>
          </div>

          {errorState === 'ignored' ? (
            <div className="unknown-error-body unknown-error-ignored">
              <strong>ERROR IGNORED</strong>
              <p>system continuing<span className="unknown-cursor">_</span></p>
              <small>consequences: unknown</small>
            </div>
          ) : (
            <div className="unknown-error-body">
              <strong>FATAL ERROR</strong>
              <p>FILE NOT FOUND</p>
              <dl>
                <div>
                  <dt>MEMORY ADDRESS:</dt>
                  <dd>0x00000005</dd>
                </div>
                <div>
                  <dt>SIGNAL:</dt>
                  <dd>UNSTABLE</dd>
                </div>
                <div>
                  <dt>STATUS:</dt>
                  <dd>???</dd>
                </div>
              </dl>
            </div>
          )}

          <div className="unknown-error-actions">
            <button type="button" onClick={() => setErrorState('ignored')}>
              IGNORE
            </button>
            <button type="button" onClick={() => setErrorState('hidden')}>
              CLOSE
            </button>
            <button type="button" onClick={enterDeeperState}>
              ENTER
            </button>
          </div>
        </section>
      )}

      {isDeeper && (
        <section className="unknown-deeper-message" aria-live="polite">
          <span>ACCESS GRANTED // 05</span>
          <h2>WELCOME BACK</h2>
          <p>we remember you</p>
          <strong>ACCESS LEVEL: UNKNOWN</strong>
        </section>
      )}

      <div className="unknown-system-line" aria-hidden="true">
        <span>DIR://VOID/05</span>
        <span>SIGNAL_UNSTABLE</span>
        <span>DO NOT DISCONNECT</span>
      </div>
    </main>
  )
}

export default Unknown
