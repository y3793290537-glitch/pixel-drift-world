import { useEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Camera from './pages/Camera.jsx'
import Computer from './pages/Computer.jsx'
import Memory from './pages/Memory.jsx'
import Play from './pages/Play.jsx'
import PlayVideo from './pages/PlayVideo.jsx'
import PlayVideo2 from './pages/PlayVideo2.jsx'
import PlayVideo3 from './pages/PlayVideo3.jsx'
import PlayVideo4 from './pages/PlayVideo4.jsx'
import PlayVideo5 from './pages/PlayVideo5.jsx'
import ShadowPage from './pages/ShadowPage.jsx'
import SushiPage from './pages/SushiPage.jsx'
import Unknown from './pages/Unknown.jsx'
import { assetPath } from './assetPath.js'

const STAGE_WIDTH = 1920
const STAGE_HEIGHT = 1080
const SHOW_HOTSPOTS = false

const homeFloatingWindows = [
  { id: 'system', className: 'home-window-system', src: assetPath('assets/home-windows/system.png') },
  { id: 'dream', className: 'home-window-dream', src: assetPath('assets/home-windows/dream.png') },
  { id: 'eye-orange', className: 'home-window-eye-orange', src: assetPath('assets/home-windows/eye-orange.png') },
  { id: 'eye-purple', className: 'home-window-eye-purple', src: assetPath('assets/home-windows/eye-purple.png') },
  { id: 'meow', className: 'home-window-meow', src: assetPath('assets/home-windows/meow.png') },
  { id: 'player', className: 'home-window-player', src: assetPath('assets/home-windows/player.png') },
  { id: 'reminder', className: 'home-window-reminder', src: assetPath('assets/home-windows/reminder.png') },
  { id: 'vibe', className: 'home-window-vibe', src: assetPath('assets/home-windows/vibe.png') },
]

function getStageScale() {
  return Math.min(
    window.innerWidth / STAGE_WIDTH,
    window.innerHeight / STAGE_HEIGHT,
  )
}

function App() {
  const [scale, setScale] = useState(getStageScale)
  const [homeMusicEnabled, setHomeMusicEnabled] = useState(false)
  const hoverAudioRef = useRef(null)
  const homeMusicRef = useRef(null)
  const location = useLocation()
  const hasLeftHomeRef = useRef(location.pathname !== '/')
  const navigate = useNavigate()

  const playHoverSound = () => {
    if (!hoverAudioRef.current) {
      hoverAudioRef.current = new Audio(assetPath('assets/sounds/ui-hover.mp3'))
      hoverAudioRef.current.volume = 0.35
    }

    hoverAudioRef.current.currentTime = 0
    hoverAudioRef.current.play().catch(() => {})
  }

  const toggleHomeMusic = () => {
    const homeMusic = homeMusicRef.current

    if (!homeMusic) {
      return
    }

    if (homeMusicEnabled) {
      homeMusic.pause()
      setHomeMusicEnabled(false)
      return
    }

    homeMusic.play()
      .then(() => setHomeMusicEnabled(true))
      .catch(() => setHomeMusicEnabled(false))
  }

  useEffect(() => {
    const handleResize = () => {
      setScale(getStageScale())
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  useEffect(() => {
    if (location.pathname !== '/') {
      hasLeftHomeRef.current = true
      return undefined
    }

    const homeMusic = new Audio(assetPath('assets/sounds/home-music.mp3'))
    homeMusic.loop = true
    homeMusic.volume = 0.4
    homeMusic.preload = 'auto'
    homeMusicRef.current = homeMusic

    const resumeHomeMusic = () => {
      homeMusic.muted = false
      homeMusic.play()
        .then(() => setHomeMusicEnabled(true))
        .catch(() => setHomeMusicEnabled(false))
    }

    if (hasLeftHomeRef.current) {
      resumeHomeMusic()
      window.addEventListener('pointerdown', resumeHomeMusic, { once: true })
    }

    return () => {
      window.removeEventListener('pointerdown', resumeHomeMusic)
      homeMusic.pause()
      homeMusic.currentTime = 0
      setHomeMusicEnabled(false)

      if (homeMusicRef.current === homeMusic) {
        homeMusicRef.current = null
      }
    }
  }, [location.pathname])

  return (
    <Routes>
      <Route
        path="/"
        element={
          <div className="viewport">
            <div
              className={`stage${SHOW_HOTSPOTS ? ' show-hotspots' : ''}`}
              style={{
                transform: `translate(-50%, -50%) scale(${scale})`,
              }}
            >
              <div className="home-title-position" aria-hidden="true">
                <img
                  className="home-title-float"
                  src={assetPath('assets/home-title/pixel-drift-world-transparent-clean-v3.png')}
                  alt=""
                  draggable="false"
                />
              </div>

              <div className="home-floating-windows" aria-hidden="true">
                {homeFloatingWindows.map((window) => (
                  <div
                    key={window.id}
                    className={`home-window-position ${window.className}`}
                  >
                    <img
                      className="home-window-float"
                      src={window.src}
                      alt=""
                      draggable="false"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                className={`home-volume-button${homeMusicEnabled ? ' is-playing' : ''}`}
                aria-label={homeMusicEnabled ? '关闭首页背景音乐' : '播放首页背景音乐'}
                aria-pressed={homeMusicEnabled}
                onClick={toggleHomeMusic}
              >
                <span aria-hidden="true">{homeMusicEnabled ? '🔊' : '🔇'}</span>
              </button>

              <button
                type="button"
                aria-label="Computer"
                className="hotspot hotspot-computer"
                onClick={() => navigate('/computer')}
                onMouseEnter={playHoverSound}
              >
                <img
                  aria-hidden="true"
                  className="home-menu-icon"
                  src={assetPath('assets/home-icons/computer.png')}
                />
              </button>
              <button
                type="button"
                aria-label="Memory"
                className="hotspot hotspot-memory"
                onClick={() => navigate('/sushi')}
                onMouseEnter={playHoverSound}
              >
                <img
                  aria-hidden="true"
                  className="home-menu-icon"
                  src={assetPath('assets/home-icons/memory.png')}
                />
              </button>
              <button
                type="button"
                aria-label="Camera"
                className="hotspot hotspot-camera"
                onClick={() => navigate('/camera')}
                onMouseEnter={playHoverSound}
              >
                <img
                  aria-hidden="true"
                  className="home-menu-icon"
                  src={assetPath('assets/home-icons/camera.png')}
                />
              </button>
              <button
                type="button"
                aria-label="Play"
                className="hotspot hotspot-play"
                onClick={() => navigate('/play')}
                onMouseEnter={playHoverSound}
              >
                <img
                  aria-hidden="true"
                  className="home-menu-icon"
                  src={assetPath('assets/home-icons/play.png')}
                />
              </button>
              <button
                type="button"
                aria-label="Unknown"
                className="hotspot hotspot-unknown"
                onClick={() => navigate('/shadow')}
                onMouseEnter={playHoverSound}
              >
                <span
                  aria-hidden="true"
                  className="home-menu-icon home-shadow-icon"
                />
              </button>
            </div>
          </div>
        }
      />
      <Route path="/computer" element={<Computer />} />
      <Route path="/memory" element={<Memory />} />
      <Route path="/sushi" element={<SushiPage />} />
      <Route path="/camera" element={<Camera />} />
      <Route path="/play" element={<Play />} />
      <Route path="/play/video" element={<PlayVideo />} />
      <Route path="/play/video/2" element={<PlayVideo2 />} />
      <Route path="/play/video/3" element={<PlayVideo3 />} />
      <Route path="/play/video/4" element={<PlayVideo4 />} />
      <Route path="/play/video/5" element={<PlayVideo5 />} />
      <Route path="/shadow" element={<ShadowPage />} />
      <Route path="/unknown" element={<Unknown />} />
    </Routes>
  )
}

export default App
