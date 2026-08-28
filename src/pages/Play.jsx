import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const PLAY_STAGE_WIDTH = 1536
const PLAY_STAGE_HEIGHT = 1024
const SHOW_PLAY_HOTSPOTS = false

function getPlayStageScale() {
  return Math.min(
    window.innerWidth / PLAY_STAGE_WIDTH,
    window.innerHeight / PLAY_STAGE_HEIGHT,
  )
}

function Play() {
  const [scale, setScale] = useState(getPlayStageScale)
  const navigate = useNavigate()

  useEffect(() => {
    const handleResize = () => {
      setScale(getPlayStageScale())
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <main className="play-page">
      <Link to="/" className="play-back">
        ← BACK
      </Link>

      <div className="play-viewport">
        <div
          className="play-stage"
          style={{
            transform: `translate(-50%, -50%) scale(${scale})`,
          }}
        >
          <button
            type="button"
            aria-label="Play slot 1"
            className={`play-slot-1${SHOW_PLAY_HOTSPOTS ? ' is-debug' : ''}`}
            onClick={() => navigate('/play/video')}
          />
          <button
            type="button"
            aria-label="Play slot 2"
            className={`play-slot-2${SHOW_PLAY_HOTSPOTS ? ' is-debug' : ''}`}
            onClick={() => navigate('/play/video/2')}
          />
          <button
            type="button"
            aria-label="Play slot 3"
            className={`play-slot-3${SHOW_PLAY_HOTSPOTS ? ' is-debug' : ''}`}
            onClick={() => navigate('/play/video/3')}
          />
          <button
            type="button"
            aria-label="Play slot 4"
            className={`play-slot-4${SHOW_PLAY_HOTSPOTS ? ' is-debug' : ''}`}
            onClick={() => navigate('/play/video/4')}
          />
          <button
            type="button"
            aria-label="Play slot 5"
            className={`play-slot-5${SHOW_PLAY_HOTSPOTS ? ' is-debug' : ''}`}
            onClick={() => navigate('/play/video/5')}
          />
        </div>
      </div>
    </main>
  )
}

export default Play
