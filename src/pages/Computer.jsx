import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { assetPath } from '../assetPath.js'
import './Computer.css'

const CANVAS_WIDTH = 1440
const CANVAS_HEIGHT = 1000

const gifLayout = [
  { id: 1, src: 'worker-01.gif', building: 'left', left: 0, top: 0, width: 158, height: 64, zIndex: 2, objectPosition: '50% 34%' },
  { id: 2, src: 'worker-02.gif', building: 'left', left: 154, top: 0, width: 119, height: 64, zIndex: 3, objectPosition: '54% 36%' },
  { id: 3, src: 'worker-03.gif', building: 'left', left: 0, top: 60, width: 109, height: 58, zIndex: 3, objectPosition: '46% 32%' },
  { id: 4, src: 'worker-04.gif', building: 'left', left: 105, top: 60, width: 168, height: 58, zIndex: 2, objectPosition: '50% 40%' },
  { id: 5, src: 'worker-05.gif', building: 'left', left: 0, top: 114, width: 180, height: 70, zIndex: 2, objectPosition: '48% 35%' },
  { id: 6, src: 'worker-06.gif', building: 'left', left: 176, top: 114, width: 97, height: 70, zIndex: 3, objectPosition: '56% 36%' },
  { id: 7, src: 'worker-07.gif', building: 'left', left: 0, top: 180, width: 129, height: 67, zIndex: 3, objectPosition: '48% 38%' },
  { id: 8, src: 'worker-08.gif', building: 'left', left: 125, top: 180, width: 148, height: 67, zIndex: 2, objectPosition: '52% 36%' },

  { id: 9, src: 'worker-09.gif', building: 'main', left: 0, top: 0, width: 260, height: 100, zIndex: 2, objectPosition: '48% 32%' },
  { id: 10, src: 'worker-010.gif', building: 'main', left: 256, top: 0, width: 198, height: 100, zIndex: 3, objectPosition: '52% 34%' },
  { id: 11, src: 'worker-011.gif', building: 'main', left: 0, top: 96, width: 149, height: 96, zIndex: 3, objectPosition: '46% 32%' },
  { id: 12, src: 'worker-012.gif', building: 'main', left: 145, top: 96, width: 190, height: 96, zIndex: 2, objectPosition: '50% 36%' },
  { id: 13, src: 'worker-013.gif', building: 'main', left: 331, top: 96, width: 123, height: 96, zIndex: 3, objectPosition: '54% 30%' },
  { id: 14, src: 'worker-014.gif', building: 'main', left: 0, top: 188, width: 205, height: 105, zIndex: 2, objectPosition: '48% 35%' },
  { id: 15, src: 'worker-015.gif', building: 'main', left: 201, top: 188, width: 253, height: 105, zIndex: 3, objectPosition: '52% 36%' },
  { id: 16, src: 'worker-016.gif', building: 'main', left: 0, top: 289, width: 184, height: 96, zIndex: 3, objectPosition: '46% 34%' },
  { id: 17, src: 'worker-017.gif', building: 'main', left: 180, top: 289, width: 124, height: 96, zIndex: 2, objectPosition: '52% 30%' },
  { id: 18, src: 'worker-018.gif', building: 'main', left: 300, top: 289, width: 154, height: 96, zIndex: 3, objectPosition: '50% 38%' },
  { id: 19, src: 'worker-019.gif', building: 'main', left: 0, top: 381, width: 255, height: 100, zIndex: 2, objectPosition: '48% 34%' },
  { id: 20, src: 'worker-020.gif', building: 'main', left: 251, top: 381, width: 203, height: 100, zIndex: 3, objectPosition: '54% 36%' },
  { id: 21, src: 'worker-021.gif', building: 'main', left: 0, top: 477, width: 154, height: 100, zIndex: 3, objectPosition: '46% 34%' },
  { id: 22, src: 'worker-022.gif', building: 'main', left: 150, top: 477, width: 184, height: 100, zIndex: 2, objectPosition: '50% 36%' },
  { id: 23, src: 'worker-023.gif', building: 'main', left: 330, top: 477, width: 124, height: 100, zIndex: 3, objectPosition: '54% 32%' },

  { id: 24, src: 'worker-024.gif', building: 'right', left: 0, top: 0, width: 165, height: 95, zIndex: 2, objectPosition: '48% 34%' },
  { id: 25, src: 'worker-025.gif', building: 'right', left: 161, top: 0, width: 115, height: 95, zIndex: 3, objectPosition: '54% 32%' },
  { id: 26, src: 'worker-026.gif', building: 'right', left: 0, top: 91, width: 124, height: 90, zIndex: 3, objectPosition: '46% 36%' },
  { id: 27, src: 'worker-027.gif', building: 'right', left: 120, top: 91, width: 156, height: 90, zIndex: 2, objectPosition: '52% 34%' },
  { id: 28, src: 'worker-028.gif', building: 'right', left: 0, top: 177, width: 175, height: 94, zIndex: 2, objectPosition: '48% 32%' },
  { id: 29, src: 'worker-029.gif', building: 'right', left: 171, top: 177, width: 105, height: 94, zIndex: 3, objectPosition: '56% 34%' },
  { id: 30, src: 'worker-030.gif', building: 'right', left: 0, top: 267, width: 139, height: 92, zIndex: 3, objectPosition: '46% 34%' },
  { id: 31, src: 'worker-031.gif', building: 'right', left: 135, top: 267, width: 141, height: 92, zIndex: 2, objectPosition: '52% 36%' },
  { id: 32, src: 'worker-032.gif', building: 'right', left: 0, top: 355, width: 276, height: 100, zIndex: 2, objectPosition: '50% 38%' },
]

const workerGifs = gifLayout.map((slot) => slot.src)

function shuffle(items) {
  const shuffled = [...items]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }

  return shuffled
}

function getCanvasScale() {
  return Math.min(
    window.innerWidth / CANVAS_WIDTH,
    window.innerHeight / CANVAS_HEIGHT,
  )
}

function GifZone({ building, label, shuffledGifs, slotBuilding = building }) {
  return (
    <div className={`gif-zone ${building}-gif-zone`} aria-label={label}>
      {gifLayout
        .filter((item) => item.building === slotBuilding)
        .map((item) => (
          <img
            key={item.id}
            className="worker-gif"
            src={assetPath(`assets/computer/workers/${shuffledGifs[item.id - 1]}`)}
            alt=""
            aria-hidden="true"
            draggable="false"
            style={{
              left: item.left,
              top: item.top,
              width: item.width,
              height: item.height,
              zIndex: item.zIndex,
              objectPosition: item.objectPosition,
            }}
          />
        ))}
    </div>
  )
}

function Computer() {
  const [scale, setScale] = useState(getCanvasScale)
  const [shuffledGifs, setShuffledGifs] = useState(workerGifs)
  const musicRef = useRef(null)
  const ambienceRef = useRef(null)

  const reshuffleGifs = (event) => {
    if (event.target.closest('.computer-back')) {
      return
    }

    setShuffledGifs((currentGifs) => {
      const nextGifs = shuffle(workerGifs)

      if (nextGifs.every((gif, index) => gif === currentGifs[index])) {
        nextGifs.push(nextGifs.shift())
      }

      return nextGifs
    })
  }

  useEffect(() => {
    const handleResize = () => setScale(getCanvasScale())

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const music = musicRef.current
    const ambience = ambienceRef.current

    if (!music || !ambience) {
      return undefined
    }

    music.volume = 0.28
    ambience.volume = 0.26

    const playBoth = () => {
      const musicPlay = music.paused
        ? music.play().catch(() => undefined)
        : Promise.resolve()
      const ambiencePlay = ambience.paused
        ? ambience.play().catch(() => undefined)
        : Promise.resolve()

      return Promise.all([musicPlay, ambiencePlay])
    }

    const handleFirstPointerDown = () => {
      playBoth()
    }

    window.addEventListener('pointerdown', handleFirstPointerDown, { once: true })
    playBoth().then(() => {
      if (!music.paused && !ambience.paused) {
        window.removeEventListener('pointerdown', handleFirstPointerDown)
      }
    })

    return () => {
      window.removeEventListener('pointerdown', handleFirstPointerDown)
      music.pause()
      ambience.pause()
      music.currentTime = 0
      ambience.currentTime = 0
    }
  }, [])

  return (
    <main className="computer-page" onClick={reshuffleGifs}>
      <audio
        ref={musicRef}
        src={assetPath('assets/computer/sounds/computer-music.mp3')}
        loop
        preload="auto"
      />
      <audio
        ref={ambienceRef}
        src={assetPath('assets/computer/sounds/computer-ambience.mp3')}
        loop
        preload="auto"
      />

      <div
        className="computer-canvas"
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <Link to="/" className="computer-back" aria-label="Back to home">
          ← BACK
        </Link>

        <section className="computer-building" aria-label="Worker collage building">
          <img
            className="computer-building-background"
            src={assetPath('assets/computer/computer-building-frame.png')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />

          <div className="gif-layer">
            <GifZone
              building="left"
              label="Left building worker collage"
              shuffledGifs={shuffledGifs}
            />
            <GifZone
              building="center"
              slotBuilding="main"
              label="Center building worker collage"
              shuffledGifs={shuffledGifs}
            />
            <GifZone
              building="right"
              label="Right building worker collage"
              shuffledGifs={shuffledGifs}
            />
          </div>

          <img
            className="computer-building-frame"
            src={assetPath('assets/computer/computer-building-frame-overlay.png')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />
        </section>
      </div>
    </main>
  )
}

export default Computer
