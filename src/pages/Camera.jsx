import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { assetPath } from '../assetPath.js'

const STAGE_WIDTH = 1536
const STAGE_HEIGHT = 1024
const SHOW_CAMERA_HOTSPOTS = false
const CAMERA_VIDEOS = [
  assetPath('assets/camera/camera-video-01.mp4'),
  assetPath('assets/camera/camera-video-02.mp4?v=20260819'),
  assetPath('assets/camera/camera-video-03.mp4?v=20260819'),
  assetPath('assets/camera/camera-video-04.mp4?v=20260819'),
]
const CAMERA_DATES = [
  { time: 'AM  9:12', date: 'MAR.08.2026' },
  { time: 'PM  2:46', date: 'JUN.21.2026' },
  { time: 'PM  6:05', date: 'APR.14.2026' },
  { time: 'PM 11:38', date: 'MAY.27.2026' },
]

function getCameraScale() {
  return Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT)
}

function formatTimecode(seconds) {
  const totalSeconds = Math.max(0, Math.floor(seconds || 0))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const secs = totalSeconds % 60
  return [hours, minutes, secs]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')
}

function Camera() {
  const videoRef = useRef(null)
  const longPressTimerRef = useRef(null)
  const seekIntervalRef = useRef(null)
  const didLongPressRef = useRef(false)
  const navigate = useNavigate()
  const [scale, setScale] = useState(getCameraScale)
  const [timecode, setTimecode] = useState('00:00:00')
  const [isPlaying, setIsPlaying] = useState(false)
  const [videoIndex, setVideoIndex] = useState(0)
  const [seekDirection, setSeekDirection] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    const handleResize = () => setScale(getCameraScale())
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') navigate('/')
    }
    window.addEventListener('resize', handleResize)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [navigate])

  useEffect(() => {
    let animationFrame
    const updateTimecode = () => {
      if (videoRef.current) setTimecode(formatTimecode(videoRef.current.currentTime))
      animationFrame = window.requestAnimationFrame(updateTimecode)
    }
    animationFrame = window.requestAnimationFrame(updateTimecode)
    return () => window.cancelAnimationFrame(animationFrame)
  }, [])

  useEffect(() => () => {
    window.clearTimeout(longPressTimerRef.current)
    window.clearInterval(seekIntervalRef.current)
  }, [])

  const resetCurrentVideo = () => {
    const video = videoRef.current
    if (!video) return
    video.pause()
    video.currentTime = 0
    setTimecode('00:00:00')
    setIsPlaying(false)
  }

  const togglePlayback = async () => {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      video.muted = false
      video.volume = 1
      try {
        await video.play()
      } catch (error) {
        if (error.name !== 'AbortError') console.error('Unable to play camera video', error)
      }
    } else {
      video.pause()
    }
  }

  const switchVideo = (direction) => {
    resetCurrentVideo()
    setVideoIndex((currentIndex) => (
      (currentIndex + direction + CAMERA_VIDEOS.length) % CAMERA_VIDEOS.length
    ))
  }

  const startLongPress = (direction) => {
    didLongPressRef.current = false
    window.clearTimeout(longPressTimerRef.current)
    window.clearInterval(seekIntervalRef.current)

    longPressTimerRef.current = window.setTimeout(() => {
      didLongPressRef.current = true
      setSeekDirection(direction)
      seekIntervalRef.current = window.setInterval(() => {
        const video = videoRef.current
        if (!video || !Number.isFinite(video.duration)) return
        const nextTime = Math.min(
          Math.max(video.currentTime + direction * 0.5, 0),
          Math.max(video.duration - 0.05, 0),
        )
        video.currentTime = nextTime
      }, 100)
    }, 450)
  }

  const stopLongPress = () => {
    window.clearTimeout(longPressTimerRef.current)
    window.clearInterval(seekIntervalRef.current)
    setSeekDirection(0)
  }

  const handleDirectionalClick = (direction) => {
    if (didLongPressRef.current) {
      didLongPressRef.current = false
      return
    }
    switchVideo(direction)
  }

  const selectMenuVideo = (nextVideoIndex) => {
    resetCurrentVideo()
    setVideoIndex(nextVideoIndex)
    setIsMenuOpen(false)
  }

  return (
    <main className="camera-page">
      <div
        className="camera-stage"
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <button
          type="button"
          className="camera-home-button"
          aria-label="Return to home"
          onClick={() => navigate('/')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3.5 10.8 12 3.7l8.5 7.1v9.1h-6v-5.8h-5v5.8h-6z" />
          </svg>
        </button>

        <video
          ref={videoRef}
          className="camera-video"
          src={CAMERA_VIDEOS[videoIndex]}
          playsInline
          loop
          onLoadedData={resetCurrentVideo}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setTimecode('00:00:00')}
          aria-label="Camera LCD video"
        />

        <button
          type="button"
          className={`camera-control-hotspot camera-left-hotspot${SHOW_CAMERA_HOTSPOTS ? ' is-visible' : ''}`}
          onPointerDown={() => startLongPress(-1)}
          onPointerUp={stopLongPress}
          onPointerLeave={stopLongPress}
          onPointerCancel={stopLongPress}
          onClick={() => handleDirectionalClick(-1)}
          aria-label="Previous camera video"
        />
        <button
          type="button"
          className={`camera-control-hotspot camera-right-hotspot${SHOW_CAMERA_HOTSPOTS ? ' is-visible' : ''}`}
          onPointerDown={() => startLongPress(1)}
          onPointerUp={stopLongPress}
          onPointerLeave={stopLongPress}
          onPointerCancel={stopLongPress}
          onClick={() => handleDirectionalClick(1)}
          aria-label="Next camera video"
        />
        <button
          type="button"
          className={`camera-control-hotspot camera-play-hotspot${SHOW_CAMERA_HOTSPOTS ? ' is-visible' : ''}`}
          onClick={togglePlayback}
          aria-label={isPlaying ? 'Pause camera video' : 'Play camera video'}
        />
        <button
          type="button"
          className={`camera-control-hotspot camera-menu-hotspot${SHOW_CAMERA_HOTSPOTS ? ' is-visible' : ''}`}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          aria-label={isMenuOpen ? 'Close camera video menu' : 'Open camera video menu'}
          aria-pressed={isMenuOpen}
        />

        <img
          className="camera-frame"
          src={assetPath('assets/camera/camera-frame.png')}
          alt="Digital camera back"
          draggable="false"
        />

        <div className="camera-hud" aria-hidden="true">
          <div className="camera-hud-block camera-hud-top-left">
            <span className="camera-play-state">
              {seekDirection < 0 ? '◀◀' : seekDirection > 0 ? '▶▶' : isPlaying ? '▶' : 'Ⅱ'}
            </span>
            <span>{timecode}</span>
          </div>
          <div className="camera-hud-block camera-hud-top-right">
            <span>100-0042</span>
            <span>ISO 400</span>
            <span className="camera-hud-battery"><i /><i /><i /></span>
          </div>
          <div className="camera-hud-block camera-hud-bottom-left">
            <span className="camera-hdv">HDV</span>
            <span>F2.8&nbsp;&nbsp; 1/60</span>
          </div>
          <div className="camera-hud-block camera-hud-bottom-right">
            <span>{CAMERA_DATES[videoIndex].time}</span>
            <span>{CAMERA_DATES[videoIndex].date}</span>
          </div>
        </div>

        {isMenuOpen && (
          <div className="camera-video-menu" role="dialog" aria-label="Camera video menu">
            {CAMERA_VIDEOS.map((videoSource, index) => (
              <button
                key={videoSource}
                type="button"
                className={`camera-video-menu-item${index === videoIndex ? ' is-current' : ''}`}
                onClick={() => selectMenuVideo(index)}
                aria-label={`Open camera video ${index + 1}`}
              >
                <video
                  src={videoSource}
                  muted
                  autoPlay
                  playsInline
                  loop
                  preload="metadata"
                  aria-hidden="true"
                />
                <span>{String(index + 1).padStart(2, '0')}</span>
              </button>
            ))}
          </div>
        )}

        <Link className="camera-back" to="/" aria-label="Back to home">BACK</Link>
      </div>
    </main>
  )
}

export default Camera
