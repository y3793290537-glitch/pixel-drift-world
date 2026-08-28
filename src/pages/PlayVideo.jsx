import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { assetPath } from '../assetPath.js'

const videoSources = {
  1: assetPath('assets/play/video1.mp4'),
  2: assetPath('assets/play/video2.mp4'),
  3: assetPath('assets/play/video3.mp4'),
}

const SHOW_VIDEO_HOTSPOTS = false

function PlayVideo() {
  const [currentVideo, setCurrentVideo] = useState(1)
  const [videoAspect, setVideoAspect] = useState(1582 / 1080)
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
    <main className="play-video-page">
      {showPixelBackground && (
        <img
          src={assetPath('assets/play/video-bg.png')}
          className="play-video-pixel-bg play-video-pixel-bg--foreground"
          alt=""
          aria-hidden="true"
        />
      )}

      <Link to="/play" className="play-video-back">
        ← BACK
      </Link>

      <div
        className="play-video-stage"
        style={{ '--play-video-aspect': videoAspect }}
      >
        <video
          key={currentVideo}
          className="play-video-element"
          src={videoSources[currentVideo]}
          autoPlay
          playsInline
          loop={currentVideo === 2 || currentVideo === 3}
          preload="auto"
          onLoadedMetadata={(event) => {
            event.currentTarget.volume = 0.35
            const { videoWidth, videoHeight } = event.currentTarget

            if (currentVideo !== 1 && videoWidth && videoHeight) {
              setVideoAspect(videoWidth / videoHeight)
            }
          }}
          onEnded={handleVideoEnded}
        />

        <div className="play-video-overlay">
          {currentVideo === 2 && (
            <button
              type="button"
              className={`play-video-action play-video-a${SHOW_VIDEO_HOTSPOTS ? ' is-debug' : ''}`}
              aria-label="Next video"
              aria-keyshortcuts="A"
              onClick={() => setCurrentVideo(3)}
            >
              A
            </button>
          )}

          {currentVideo === 3 && (
            <button
              type="button"
              className={`play-video-action play-video-b${SHOW_VIDEO_HOTSPOTS ? ' is-debug' : ''}`}
              aria-label="Back to previous video"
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

export default PlayVideo
