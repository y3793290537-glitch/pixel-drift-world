import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { assetPath } from '../assetPath.js'
import './SushiPage.css'

const SUSHI_STAGE_WIDTH = 1672
const SUSHI_STAGE_HEIGHT = 941
const SOY_BOTTLE_HOME = { x: 1406, y: 394 }
const SOY_BOTTLE_POUR_POSITION = { x: 1310, y: 710 }
const SOY_DISH_DROP_ZONE = {
  left: 1125,
  right: 1370,
  top: 675,
  bottom: 900,
}

const characters = [
  { id: 1, src: assetPath('assets/sushi/characters/sushi-01.png'), personSrc: assetPath('assets/sushi/characters/separated/sushi-01-person.png'), plateSrc: assetPath('assets/sushi/characters/separated/sushi-01-plate.png'), delay: '0s', width: 142, personWidth: 150, plateWidth: 139, offsetY: 2 },
  { id: 2, src: assetPath('assets/sushi/characters/sushi-02.png'), personSrc: assetPath('assets/sushi/characters/separated/sushi-02-person.png'), plateSrc: assetPath('assets/sushi/characters/separated/sushi-02-plate.png'), delay: '-3.4s', width: 224, personWidth: 132, plateWidth: 127, offsetY: -12 },
  { id: 3, src: assetPath('assets/sushi/characters/sushi-03.png'), personSrc: assetPath('assets/sushi/characters/separated/sushi-03-person.png'), plateSrc: assetPath('assets/sushi/characters/separated/sushi-03-plate.png'), delay: '-6.8s', width: 162, personWidth: 134, plateWidth: 176, offsetY: 35 },
  { id: 4, src: assetPath('assets/sushi/characters/sushi-04.png'), personSrc: assetPath('assets/sushi/characters/separated/sushi-04-person.png'), plateSrc: assetPath('assets/sushi/characters/separated/sushi-04-plate.png'), delay: '-10.2s', width: 226, personWidth: 130, plateWidth: 64, offsetY: 64 },
  { id: 5, src: assetPath('assets/sushi/characters/sushi-05.png'), personSrc: assetPath('assets/sushi/characters/separated/sushi-05-person.png'), plateSrc: assetPath('assets/sushi/characters/separated/sushi-05-plate.png'), delay: '-13.6s', width: 222, personWidth: 145, plateWidth: 156, offsetY: 78 },
  { id: 6, src: assetPath('assets/sushi/characters/sushi-06.png'), personSrc: assetPath('assets/sushi/characters/separated/sushi-06-person.png'), plateSrc: assetPath('assets/sushi/characters/separated/sushi-06-plate.png'), delay: '-17s', width: 185, personWidth: 137, plateWidth: 158, offsetY: 48 },
  { id: 7, src: assetPath('assets/sushi/characters/sushi-07.png'), personSrc: assetPath('assets/sushi/characters/separated/sushi-07-person.png'), plateSrc: assetPath('assets/sushi/characters/separated/sushi-07-plate.png'), delay: '-20.4s', width: 228, personWidth: 110, plateWidth: 118, offsetY: 73 },
]

const detachedPlacement = {
  1: { personX: -5, personY: -62, plateX: -3, plateY: -80 },
  2: { personX: 4, personY: -74, plateX: 2, plateY: -78 },
  3: { personX: 7, personY: -76, plateX: -2, plateY: -70 },
  4: { personX: 4, personY: -73, plateX: 0, plateY: -83 },
  5: { personX: 5, personY: -83, plateX: 1, plateY: -58 },
  6: { personX: 8, personY: -68, plateX: 7, plateY: -82 },
  7: { personX: 0, personY: -74, plateX: 3, plateY: -83 },
}

function getSushiStageScale() {
  return Math.min(
    window.innerWidth / SUSHI_STAGE_WIDTH,
    window.innerHeight / SUSHI_STAGE_HEIGHT,
  )
}

function playSound(audio) {
  if (!audio) {
    return
  }

  audio.currentTime = 0
  audio.play().catch(() => {})
}

function SushiPage() {
  const [scale, setScale] = useState(getSushiStageScale)
  const [pickedId, setPickedId] = useState(null)
  const [placedId, setPlacedId] = useState(null)
  const [consumedIds, setConsumedIds] = useState([])
  const [dippedIds, setDippedIds] = useState([])
  const [detachedPlateId, setDetachedPlateId] = useState(null)
  const [isDipping, setIsDipping] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [bottlePosition, setBottlePosition] = useState(SOY_BOTTLE_HOME)
  const [isBottleFollowing, setIsBottleFollowing] = useState(false)
  const [isBottlePouring, setIsBottlePouring] = useState(false)
  const [hasSoySauce, setHasSoySauce] = useState(false)
  const [resetVersion, setResetVersion] = useState(0)
  const stageRef = useRef(null)
  const bottleAnimationTimersRef = useRef([])
  const dipAnimationTimerRef = useRef(null)
  const ambienceAudioRef = useRef(null)
  const musicAudioRef = useRef(null)
  const pickupAudioRef = useRef(null)
  const eatAudioRef = useRef(null)

  useEffect(() => {
    const handleResize = () => {
      setScale(getSushiStageScale())
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  useEffect(() => {
    const ambienceAudio = new Audio(assetPath('assets/sushi/sounds/sushi-ambience.wav'))
    const musicAudio = new Audio(assetPath('assets/sushi/sounds/sushi-music.wav'))
    let isUnmounted = false

    ambienceAudio.loop = true
    ambienceAudio.volume = 0.17
    musicAudio.loop = true
    musicAudio.volume = 0.21
    ambienceAudioRef.current = ambienceAudio
    musicAudioRef.current = musicAudio

    const removeInteractionFallback = () => {
      document.removeEventListener('click', handleFirstInteraction, true)
    }

    const tryPlayAudio = (audio) => {
      if (!audio.paused) {
        return Promise.resolve()
      }

      return audio.play().catch(() => {})
    }

    const tryPlayBackgroundAudio = () => {
      Promise.all([
        tryPlayAudio(ambienceAudio),
        tryPlayAudio(musicAudio),
      ]).then(() => {
        if (isUnmounted) {
          ambienceAudio.pause()
          ambienceAudio.currentTime = 0
          musicAudio.pause()
          musicAudio.currentTime = 0
          return
        }

        if (!ambienceAudio.paused && !musicAudio.paused) {
          removeInteractionFallback()
        }
      })
    }

    function handleFirstInteraction() {
      tryPlayBackgroundAudio()
    }

    document.addEventListener('click', handleFirstInteraction, true)
    tryPlayBackgroundAudio()

    return () => {
      isUnmounted = true
      removeInteractionFallback()
      ambienceAudio.pause()
      ambienceAudio.currentTime = 0
      musicAudio.pause()
      musicAudio.currentTime = 0
      ambienceAudioRef.current = null
      musicAudioRef.current = null
    }
  }, [])

  useEffect(() => {
    const pickupAudio = new Audio(assetPath('assets/sushi/sounds/sushi-pickup.mp3'))
    const eatAudio = new Audio(assetPath('assets/sushi/sounds/sushi-eat.mp3'))

    pickupAudio.volume = 0.45
    eatAudio.volume = 0.65
    pickupAudioRef.current = pickupAudio
    eatAudioRef.current = eatAudio

    return () => {
      pickupAudio.pause()
      eatAudio.pause()
      pickupAudioRef.current = null
      eatAudioRef.current = null
    }
  }, [])

  useEffect(() => {
    if (pickedId === null) {
      return undefined
    }

    const handleMouseMove = (event) => {
      setMousePosition({ x: event.clientX, y: event.clientY })
    }

    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [pickedId])

  useEffect(() => () => {
    bottleAnimationTimersRef.current.forEach((timerId) => {
      window.clearTimeout(timerId)
    })
    window.clearTimeout(dipAnimationTimerRef.current)
  }, [])

  const getStagePoint = (event) => {
    const stageRect = stageRef.current.getBoundingClientRect()
    const stageScale = stageRect.width / SUSHI_STAGE_WIDTH

    return {
      x: (event.clientX - stageRect.left) / stageScale,
      y: (event.clientY - stageRect.top) / stageScale,
    }
  }

  const handleBottleClick = (event) => {
    if (isBottlePouring) {
      return
    }

    if (!isBottleFollowing) {
      event.stopPropagation()
      setIsBottleFollowing(true)
    }
  }

  const handleStageClick = (event) => {
    if (!isBottleFollowing || isBottlePouring) {
      return
    }

    const clickPosition = getStagePoint(event)

    const isOverSoyDish = (
      clickPosition.x >= SOY_DISH_DROP_ZONE.left
      && clickPosition.x <= SOY_DISH_DROP_ZONE.right
      && clickPosition.y >= SOY_DISH_DROP_ZONE.top
      && clickPosition.y <= SOY_DISH_DROP_ZONE.bottom
    )

    if (!isOverSoyDish) {
      return
    }

    setIsBottleFollowing(false)
    setBottlePosition(SOY_BOTTLE_POUR_POSITION)
    setIsBottlePouring(true)

    const fillDishTimer = window.setTimeout(() => {
      setHasSoySauce(true)
    }, 550)
    const returnBottleTimer = window.setTimeout(() => {
      setBottlePosition(SOY_BOTTLE_HOME)
      setIsBottlePouring(false)
    }, 1700)

    bottleAnimationTimersRef.current = [fillDishTimer, returnBottleTimer]
  }

  useEffect(() => {
    if (!isBottleFollowing) {
      return undefined
    }

    const handleBottleMouseMove = (event) => {
      setBottlePosition(getStagePoint(event))
    }

    window.addEventListener('mousemove', handleBottleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleBottleMouseMove)
    }
  }, [isBottleFollowing])

  const handlePick = (characterId, event) => {
    if (placedId !== null || isDipping) {
      return
    }

    playSound(pickupAudioRef.current)
    setMousePosition({ x: event.clientX, y: event.clientY })
    setPickedId(characterId)
  }

  const handlePlace = () => {
    if (pickedId === null || placedId !== null || isDipping) {
      return
    }

    setPlacedId(pickedId)
    setPickedId(null)
  }

  const handleSoyDishClick = (event) => {
    if (pickedId === null || !hasSoySauce || isDipping) {
      return
    }

    event.stopPropagation()
    setDetachedPlateId(pickedId)
    setIsDipping(true)

    dipAnimationTimerRef.current = window.setTimeout(() => {
      setDippedIds((previousIds) => (
        previousIds.includes(pickedId)
          ? previousIds
          : [...previousIds, pickedId]
      ))
      setIsDipping(false)
    }, 1400)
  }

  const handleConsumePlaced = () => {
    if (placedId === null) {
      return
    }

    playSound(eatAudioRef.current)
    setConsumedIds((previousIds) => [...previousIds, placedId])
    if (detachedPlateId === placedId) {
      setDetachedPlateId(null)
    }
    setPlacedId(null)
  }

  const handleResetPage = (event) => {
    event.stopPropagation()

    bottleAnimationTimersRef.current.forEach((timerId) => {
      window.clearTimeout(timerId)
    })
    bottleAnimationTimersRef.current = []
    window.clearTimeout(dipAnimationTimerRef.current)

    setPickedId(null)
    setPlacedId(null)
    setConsumedIds([])
    setDippedIds([])
    setDetachedPlateId(null)
    setIsDipping(false)
    setBottlePosition(SOY_BOTTLE_HOME)
    setIsBottleFollowing(false)
    setIsBottlePouring(false)
    setHasSoySauce(false)
    setResetVersion((previousVersion) => previousVersion + 1)
  }

  const pickedCharacter = characters.find(
    (character) => character.id === pickedId,
  )
  const placedCharacter = characters.find(
    (character) => character.id === placedId,
  )
  const detachedPlateCharacter = characters.find(
    (character) => character.id === detachedPlateId,
  )

  return (
    <main className="sushi-viewport">
      <div
        ref={stageRef}
        className="sushi-stage"
        style={{ transform: `scale(${scale})` }}
        onClick={handleStageClick}
      >
        <Link
          to="/"
          className="sushi-back"
          aria-label="Back to home"
          onClick={(event) => event.stopPropagation()}
        />

        <img
          className="sushi-background"
          src={assetPath('assets/sushi/sushi-bg-no-bottle.png')}
          alt=""
        />
        <div
          className={`soy-sauce-fill${hasSoySauce ? ' is-filled' : ''}`}
          aria-hidden="true"
        />
        <button
          className="soy-dish-zone"
          type="button"
          aria-label="soy sauce dish"
          onClick={handleSoyDishClick}
        />
        {isBottlePouring && (
          <div className="soy-sauce-stream" aria-hidden="true" />
        )}
        <img
          className={`soy-sauce-bottle${isBottleFollowing ? ' is-following' : ''}${isBottlePouring ? ' is-pouring' : ''}`}
          src={assetPath('assets/sushi/soy-sauce-bottle.png')}
          alt="soy sauce bottle"
          draggable="false"
          style={{
            left: `${bottlePosition.x}px`,
            top: `${bottlePosition.y}px`,
          }}
          onClick={handleBottleClick}
        />
        <button
          className="cat-cup-reset"
          type="button"
          aria-label="reset sushi page"
          onClick={handleResetPage}
        />
        {characters.map((character) => {
          if (
            character.id === pickedId
            || character.id === placedId
            || consumedIds.includes(character.id)
          ) {
            return null
          }

          return (
            <div
              className="sushi-moving-track"
              key={`${resetVersion}-${character.id}`}
              style={{ animationDelay: character.delay }}
            >
              <div className="sushi-character-anchor">
                <img
                  className="sushi-character-image"
                  src={character.src}
                  alt={`sushi character ${character.id}`}
                  style={{
                    width: `${character.width}px`,
                    transform: `translateY(${character.offsetY}px)`,
                  }}
                  onClick={(event) => handlePick(character.id, event)}
                />
              </div>
            </div>
          )
        })}
        <div className="wood-tray-zone" onClick={handlePlace} />
        {placedCharacter && (
          <img
            className={`placed-character${dippedIds.includes(placedCharacter.id) ? ' is-soy-dipped' : ''}`}
            src={placedCharacter.src}
            alt={`sushi character ${placedCharacter.id}`}
            style={{
              width: `${placedCharacter.width}px`,
              '--character-offset-x': '0px',
              '--character-offset-y': `${placedCharacter.offsetY}px`,
            }}
            onClick={handleConsumePlaced}
          />
        )}
        {detachedPlateCharacter && placedId !== detachedPlateCharacter.id && (
          <img
            className={`detached-character-plate${detachedPlateCharacter.id === 4 ? ' is-glass-support' : ''}`}
            src={detachedPlateCharacter.plateSrc}
            alt=""
            aria-hidden="true"
            style={{
              width: `${detachedPlateCharacter.plateWidth}px`,
              '--plate-offset-x': `${detachedPlacement[detachedPlateCharacter.id].plateX}px`,
              '--plate-offset-y': `${detachedPlacement[detachedPlateCharacter.id].plateY}px`,
            }}
          />
        )}
        {pickedCharacter && isDipping && (
          <img
            className={`dipping-character${dippedIds.includes(pickedCharacter.id) ? ' is-soy-dipped' : ''}`}
            src={pickedCharacter.personSrc}
            alt={`sushi character ${pickedCharacter.id} dipping in soy sauce`}
            style={{
              width: `${pickedCharacter.personWidth}px`,
              '--person-offset-x': `${detachedPlacement[pickedCharacter.id].personX}px`,
            }}
          />
        )}
      </div>
      {pickedCharacter && !isDipping && (
        <img
          className={`sushi-picked-character${dippedIds.includes(pickedCharacter.id) ? ' is-soy-dipped' : ''}`}
          src={detachedPlateId === pickedCharacter.id ? pickedCharacter.personSrc : pickedCharacter.src}
          alt={`sushi character ${pickedCharacter.id}`}
          style={{
            left: `${mousePosition.x}px`,
            top: `${mousePosition.y}px`,
            width: `${detachedPlateId === pickedCharacter.id ? pickedCharacter.personWidth : pickedCharacter.width}px`,
            '--character-offset-x': `${detachedPlateId === pickedCharacter.id ? detachedPlacement[pickedCharacter.id].personX : 0}px`,
            '--character-offset-y': `${detachedPlateId === pickedCharacter.id ? 0 : pickedCharacter.offsetY}px`,
          }}
        />
      )}
    </main>
  )
}

export default SushiPage
