import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { assetPath } from '../assetPath.js'

const videoSources = {
  1: assetPath('assets/play/slot3/intro.mp4'),
  2: assetPath('assets/play/slot3/video6.mp4'),
  3: assetPath('assets/play/slot3/video7.mp4'),
}

const SLOT1_VIDEO_ASPECT = 1582 / 1080
const SHOW_VIDEO3_HOTSPOTS = false

function PlayVideo3() {
  const [currentVideo, setCurrentVideo] = useState(1)
  const showPixelBackground = currentVideo >= 3

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase()

      if (currentVideo === 2 && key === 'a') {
        setCurrentVideo(3)
      } else if (currentVideo === 3 && key === 'b') {
        setCurrentVideo(2)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [currentVideo])

  const handleVideoEnded = () => {
    if (currentVideo === 1) {
      setCurrentVideo(2)
    }
  }

  return (
    <main className="play-video3-page">
      {showPixelBackground && (
        <img
          src={assetPath('assets/play/video-bg.png')}
          className="play-video-pixel-bg"
          alt=""
          aria-hidden="true"
        />
      )}

      <Link to="/play" className="play-video3-back">
        ← BACK
      </Link>

      <div
        className="play-video3-stage"
        style={{ '--play-video3-aspect': SLOT1_VIDEO_ASPECT }}
      >
        <video
          key={currentVideo}
          className="play-video3-element"
          src={videoSources[currentVideo]}
          autoPlay
          playsInline
          loop={currentVideo === 2 || currentVideo === 3}
          preload="auto"
          onLoadedMetadata={(event) => {
            event.currentTarget.volume = 0.35
          }}
          onEnded={handleVideoEnded}
        />

        <div className="play-video3-overlay">
          {currentVideo === 2 && (
            <button
              type="button"
              className={`play-video3-action play-video3-a${SHOW_VIDEO3_HOTSPOTS ? ' is-debug' : ''}`}
              aria-label="Slot 3 next video"
              aria-keyshortcuts="A"
              onClick={() => setCurrentVideo(3)}
            >
              A
            </button>
          )}

          {currentVideo === 3 && (
            <button
              type="button"
              className={`play-video3-action play-video3-b${SHOW_VIDEO3_HOTSPOTS ? ' is-debug' : ''}`}
              aria-label="Slot 3 previous video"
              aria-keyshortcuts="B"
              onClick={() => setCurrentVideo(2)}
            >
              B
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

export default PlayVideo3
