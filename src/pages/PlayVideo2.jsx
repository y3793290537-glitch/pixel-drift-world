import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { assetPath } from '../assetPath.js'

const videoSources = {
  1: assetPath('assets/play/slot2/intro.mp4'),
  2: assetPath('assets/play/slot2/video4.mp4'),
  3: assetPath('assets/play/slot2/video5.mp4'),
}

const SLOT1_VIDEO_ASPECT = 1582 / 1080
const SHOW_VIDEO2_HOTSPOTS = false

function PlayVideo2() {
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
    <main className="play-video2-page">
      {showPixelBackground && (
        <img
          src={assetPath('assets/play/video-bg.png')}
          className="play-video-pixel-bg play-video-pixel-bg--foreground"
          alt=""
          aria-hidden="true"
        />
      )}

      <Link to="/play" className="play-video2-back">
        ← BACK
      </Link>

      <div
        className={`play-video2-stage${currentVideo === 3 ? ' is-third-video' : ''}`}
        style={{ '--play-video2-aspect': SLOT1_VIDEO_ASPECT }}
      >
        <video
          key={currentVideo}
          className="play-video2-element"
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

        <div className="play-video2-overlay">
          {currentVideo === 2 && (
            <button
              type="button"
              className={`play-video2-action play-video2-a${SHOW_VIDEO2_HOTSPOTS ? ' is-debug' : ''}`}
              aria-label="Slot 2 next video"
              aria-keyshortcuts="A"
              onClick={() => setCurrentVideo(3)}
            >
              A
            </button>
          )}

          {currentVideo === 3 && (
            <button
              type="button"
              className={`play-video2-action play-video2-b${SHOW_VIDEO2_HOTSPOTS ? ' is-debug' : ''}`}
              aria-label="Slot 2 previous video"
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

export default PlayVideo2
