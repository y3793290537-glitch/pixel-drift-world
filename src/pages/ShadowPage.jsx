import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { assetPath } from '../assetPath.js'
import './ShadowPage.css'

const STAGE_WIDTH = 1448
const STAGE_HEIGHT = 1086
const SHOW_SHADOW_DEBUG = false
const SHOW_BEDROOM_DEBUG = false
const SHOW_CLOSET_DEBUG = false
const TV_AREA = {
  left: 850,
  top: 330,
  width: 300,
  height: 280,
}
const BEDROOM_AREA = {
  left: 650,
  top: 190,
  width: 180,
  height: 240,
}
const CLOSET_AREA = {
  left: 520,
  top: 220,
  width: 130,
  height: 120,
}

function getStageScale() {
  return Math.min(
    window.innerWidth / STAGE_WIDTH,
    window.innerHeight / STAGE_HEIGHT,
  ) * 0.98
}

function isPointInsideArea(x, y, area) {
  return (
    x >= area.left &&
    x <= area.left + area.width &&
    y >= area.top &&
    y <= area.top + area.height
  )
}

function ShadowPage() {
  const navigate = useNavigate()
  const stageRef = useRef(null)
  const jumpAudioRef = useRef(null)
  const bgmAudioRef = useRef(null)
  const foundYouAudioRef = useRef(null)
  const bgmFadeIntervalRef = useRef(null)
  const pointerInsideRef = useRef(false)
  const transitionScheduledRef = useRef(false)
  const transitionTimersRef = useRef([])
  const closetTransitionStartedRef = useRef(false)
  const closetTransitionTimersRef = useRef([])
  const bedroomFoundRef = useRef(false)
  const bedroomFoundTimerRef = useRef(null)
  const closetFoundRef = useRef(false)
  const closetFoundReadyRef = useRef(false)
  const closetFoundTimerRef = useRef(null)
  const endingStartedRef = useRef(false)
  const endingTimersRef = useRef([])
  const [scene, setScene] = useState('livingroom')
  const [scale, setScale] = useState(getStageScale)
  const [isFlashlightActive, setIsFlashlightActive] = useState(false)
  const [isShadowFlashing, setIsShadowFlashing] = useState(false)
  const [hasFoundShadow, setHasFoundShadow] = useState(false)
  const [jumpScare, setJumpScare] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [bedroomFound, setBedroomFound] = useState(false)
  const [bedroomFoundFlash, setBedroomFoundFlash] = useState(false)
  const [bedroomJumpScare, setBedroomJumpScare] = useState(false)
  const [closetFound, setClosetFound] = useState(false)
  const [closetFoundFlash, setClosetFoundFlash] = useState(false)
  const [closetJumpScare, setClosetJumpScare] = useState(false)
  const [gameEnding, setGameEnding] = useState(false)
  const [showEndingText, setShowEndingText] = useState(false)
  const [endingBlack, setEndingBlack] = useState(false)

  const sceneBackground =
    scene === 'closet'
      ? closetJumpScare
        ? assetPath('assets/shadow/closet-jump.PNG')
        : assetPath('assets/shadow/closet-empty.PNG')
      : scene === 'bedroom'
      ? bedroomJumpScare
        ? assetPath('assets/shadow/bedroom-jump.PNG')
        : assetPath('assets/shadow/bedroom-empty.PNG')
      : assetPath('assets/shadow/livingroom-empty.png')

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
    const foundScene = new Image()
    foundScene.src = assetPath('assets/shadow/livingroom-found.png')
    const monsterScene = new Image()
    monsterScene.src = assetPath('assets/shadow/livingroom-monster.png')
    const bedroomScene = new Image()
    bedroomScene.src = assetPath('assets/shadow/bedroom-empty.PNG')
    const bedroomFoundScene = new Image()
    bedroomFoundScene.src = assetPath('assets/shadow/bedroom-found.PNG')
    const bedroomJumpScene = new Image()
    bedroomJumpScene.src = assetPath('assets/shadow/bedroom-jump.PNG')
    const closetScene = new Image()
    closetScene.src = assetPath('assets/shadow/closet-empty.PNG')
    const closetFoundScene = new Image()
    closetFoundScene.src = assetPath('assets/shadow/closet-found.PNG')
    const closetJumpScene = new Image()
    closetJumpScene.src = assetPath('assets/shadow/closet-jump.PNG')
  }, [])

  useEffect(() => {
    console.log('SCENE: LIVINGROOM')

    return () => {
      transitionTimersRef.current.forEach((timer) => {
        window.clearTimeout(timer)
      })
      transitionTimersRef.current = []
      closetTransitionTimersRef.current.forEach((timer) => {
        window.clearTimeout(timer)
      })
      closetTransitionTimersRef.current = []
      endingTimersRef.current.forEach((timer) => {
        window.clearTimeout(timer)
      })
      endingTimersRef.current = []

      if (bedroomFoundTimerRef.current !== null) {
        window.clearTimeout(bedroomFoundTimerRef.current)
        bedroomFoundTimerRef.current = null
      }

      if (closetFoundTimerRef.current !== null) {
        window.clearTimeout(closetFoundTimerRef.current)
        closetFoundTimerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    const audio = new Audio(assetPath('assets/shadow/jump-scare.mp3'))
    audio.preload = 'auto'
    audio.volume = 0.65
    jumpAudioRef.current = audio
    audio.load()
    console.log('Jump scare audio loaded')

    return () => {
      audio.pause()
      jumpAudioRef.current = null
    }
  }, [])

  useEffect(() => {
    const bgmAudio = new Audio(assetPath('assets/shadow/shadow-bgm.mp3'))
    const foundYouAudio = new Audio(assetPath('assets/shadow/found-you.mp3'))
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    const bgmAudioContext = AudioContextClass ? new AudioContextClass() : null
    const bgmSource = bgmAudioContext?.createMediaElementSource(bgmAudio)
    const bgmGain = bgmAudioContext?.createGain()

    bgmAudio.loop = true
    bgmAudio.volume = 1
    bgmAudio.preload = 'auto'
    foundYouAudio.volume = 0.55
    foundYouAudio.preload = 'auto'
    bgmAudioRef.current = bgmAudio
    foundYouAudioRef.current = foundYouAudio

    if (bgmSource && bgmGain) {
      bgmGain.gain.value = 2
      bgmSource.connect(bgmGain)
      bgmGain.connect(bgmAudioContext.destination)
    }

    const removeStartListeners = () => {
      window.removeEventListener('click', tryStartBgm)
      window.removeEventListener('mousedown', tryStartBgm)
      window.removeEventListener('keydown', tryStartBgm)
    }

    const tryStartBgm = () => {
      if (bgmAudioContext?.state === 'suspended') {
        bgmAudioContext.resume().catch(() => {})
      }

      if (!bgmAudio.paused) {
        removeStartListeners()
        return
      }

      bgmAudio.play()
        .then(removeStartListeners)
        .catch(() => {})
    }

    window.addEventListener('click', tryStartBgm)
    window.addEventListener('mousedown', tryStartBgm)
    window.addEventListener('keydown', tryStartBgm)
    tryStartBgm()

    return () => {
      removeStartListeners()

      if (bgmFadeIntervalRef.current !== null) {
        window.clearInterval(bgmFadeIntervalRef.current)
        bgmFadeIntervalRef.current = null
      }

      bgmAudio.pause()
      bgmAudio.currentTime = 0
      foundYouAudio.pause()
      foundYouAudio.currentTime = 0
      bgmSource?.disconnect()
      bgmGain?.disconnect()
      bgmAudioContext?.close().catch(() => {})

      if (bgmAudioRef.current === bgmAudio) {
        bgmAudioRef.current = null
      }

      if (foundYouAudioRef.current === foundYouAudio) {
        foundYouAudioRef.current = null
      }
    }
  }, [])

  const fadeOutBgm = () => {
    const bgmAudio = bgmAudioRef.current

    if (!bgmAudio || bgmFadeIntervalRef.current !== null) {
      return
    }

    const fadeDuration = 900
    const fadeStep = 30
    const startingVolume = bgmAudio.volume
    const startedAt = performance.now()

    bgmFadeIntervalRef.current = window.setInterval(() => {
      const progress = Math.min((performance.now() - startedAt) / fadeDuration, 1)
      bgmAudio.volume = startingVolume * (1 - progress)

      if (progress >= 1) {
        window.clearInterval(bgmFadeIntervalRef.current)
        bgmFadeIntervalRef.current = null
        bgmAudio.pause()
        bgmAudio.volume = 0
      }
    }, fadeStep)
  }

  const playFoundYouSound = () => {
    const foundYouAudio = foundYouAudioRef.current

    if (!foundYouAudio) {
      return
    }

    foundYouAudio.currentTime = 0
    foundYouAudio.play().catch(() => {})
  }

  const handlePointerMove = (event) => {
    if (gameEnding) {
      return
    }

    const stage = event.currentTarget
    const bounds = stage.getBoundingClientRect()
    const renderedScale = bounds.width / STAGE_WIDTH

    if (!Number.isFinite(renderedScale) || renderedScale <= 0) {
      return
    }

    const x = (event.clientX - bounds.left) / renderedScale
    const y = (event.clientY - bounds.top) / renderedScale

    pointerInsideRef.current = true
    stage.style.setProperty('--flashlight-x', `${x}px`)
    stage.style.setProperty('--flashlight-y', `${y}px`)

    if (
      jumpScare ||
      bedroomJumpScare ||
      closetJumpScare ||
      transitioning
    ) {
      return
    }

    setIsFlashlightActive(true)

    if (scene === 'bedroom') {
      const insideBedroomArea = isPointInsideArea(x, y, BEDROOM_AREA)

      if (
        insideBedroomArea &&
        !bedroomFound &&
        !bedroomFoundRef.current
      ) {
        bedroomFoundRef.current = true
        setBedroomFound(true)
        setBedroomFoundFlash(true)

        bedroomFoundTimerRef.current = window.setTimeout(() => {
          setBedroomFoundFlash(false)
          bedroomFoundTimerRef.current = null
        }, 300)
      }

      return
    }

    if (scene === 'closet') {
      const insideClosetArea = isPointInsideArea(x, y, CLOSET_AREA)

      if (
        insideClosetArea &&
        !closetFound &&
        !closetFoundRef.current
      ) {
        closetFoundRef.current = true
        setClosetFound(true)
        setClosetFoundFlash(true)

        closetFoundTimerRef.current = window.setTimeout(() => {
          setClosetFoundFlash(false)
          closetFoundReadyRef.current = true
          closetFoundTimerRef.current = null
        }, 300)
      }

      return
    }

    if (scene !== 'livingroom') {
      return
    }

    const insideTV = isPointInsideArea(x, y, TV_AREA)

    if (insideTV && !hasFoundShadow) {
      setIsShadowFlashing(true)
      setHasFoundShadow(true)
    }
  }

  const handlePointerLeave = () => {
    pointerInsideRef.current = false
    setIsFlashlightActive(false)
  }

  const scheduleBedroomTransition = () => {
    if (transitionScheduledRef.current || transitioning) {
      return
    }

    transitionScheduledRef.current = true

    const fadeInTimer = window.setTimeout(() => {
      console.log('TRANSITION TO BEDROOM')
      setTransitioning(true)
    }, 700)

    const switchSceneTimer = window.setTimeout(() => {
      setScene('bedroom')
      setJumpScare(false)
      setHasFoundShadow(false)
      setIsShadowFlashing(false)
      setIsFlashlightActive(false)
    }, 1050)

    const fadeOutTimer = window.setTimeout(() => {
      setTransitioning(false)
      setIsFlashlightActive(pointerInsideRef.current)
    }, 1200)

    const transitionEndTimer = window.setTimeout(() => {
      transitionTimersRef.current = []
      console.log('SCENE: BEDROOM')
    }, 1650)

    transitionTimersRef.current.push(
      fadeInTimer,
      switchSceneTimer,
      fadeOutTimer,
      transitionEndTimer,
    )
  }

  const triggerJumpScare = () => {
    if (jumpScare || transitionScheduledRef.current) {
      return
    }

    const audio = jumpAudioRef.current

    if (audio) {
      audio.currentTime = 0
      audio.play().catch((error) => {
        console.warn('Jump scare audio failed:', error)
      })
    }

    console.log('SHADOW JUMPSCARE TRIGGERED')
    setJumpScare(true)
    setIsFlashlightActive(false)
    setIsShadowFlashing(false)
    scheduleBedroomTransition()
  }

  const scheduleClosetTransition = () => {
    if (closetTransitionStartedRef.current || transitioning) {
      return
    }

    closetTransitionStartedRef.current = true

    const fadeInTimer = window.setTimeout(() => {
      console.log('TRANSITION TO CLOSET')
      setTransitioning(true)
    }, 700)

    const switchSceneTimer = window.setTimeout(() => {
      setScene('closet')
      setBedroomJumpScare(false)
      setBedroomFound(false)
      setBedroomFoundFlash(false)
      bedroomFoundRef.current = false

      if (bedroomFoundTimerRef.current !== null) {
        window.clearTimeout(bedroomFoundTimerRef.current)
        bedroomFoundTimerRef.current = null
      }

      setTransitioning(false)
      setIsFlashlightActive(pointerInsideRef.current)
    }, 1200)

    const transitionEndTimer = window.setTimeout(() => {
      closetTransitionTimersRef.current = []
      console.log('SCENE: CLOSET')
    }, 1650)

    closetTransitionTimersRef.current.push(
      fadeInTimer,
      switchSceneTimer,
      transitionEndTimer,
    )
  }

  const scheduleGameEnding = () => {
    if (endingStartedRef.current) {
      return
    }

    endingStartedRef.current = true
    setGameEnding(true)

    const finalImageTimer = window.setTimeout(() => {
      setEndingBlack(true)
      fadeOutBgm()

      const fadeToBlackTimer = window.setTimeout(() => {
        const pureBlackTimer = window.setTimeout(() => {
          setShowEndingText(true)
          playFoundYouSound()
        }, 350)

        endingTimersRef.current.push(pureBlackTimer)
      }, 700)

      endingTimersRef.current.push(fadeToBlackTimer)
    }, 800)

    endingTimersRef.current.push(finalImageTimer)
  }

  const handleEndingClick = () => {
    bgmAudioRef.current?.pause()
    foundYouAudioRef.current?.pause()
    navigate('/')
  }

  const handleStageClick = (event) => {
    if (transitioning || gameEnding) {
      return
    }

    const stage = stageRef.current

    if (!stage) {
      return
    }

    const bounds = stage.getBoundingClientRect()
    const renderedScale = bounds.width / STAGE_WIDTH

    if (!Number.isFinite(renderedScale) || renderedScale <= 0) {
      return
    }

    const clickX = (event.clientX - bounds.left) / renderedScale
    const clickY = (event.clientY - bounds.top) / renderedScale

    if (scene === 'closet') {
      const clickedCloset = isPointInsideArea(
        clickX,
        clickY,
        CLOSET_AREA,
      )

      if (
        !clickedCloset ||
        !closetFound ||
        !closetFoundReadyRef.current ||
        closetJumpScare
      ) {
        return
      }

      if (closetFoundTimerRef.current !== null) {
        window.clearTimeout(closetFoundTimerRef.current)
        closetFoundTimerRef.current = null
      }

      const audio = jumpAudioRef.current

      if (audio) {
        audio.currentTime = 0
        audio.play().catch((error) => {
          console.warn('Jump scare audio failed:', error)
        })
      }

      setClosetFoundFlash(false)
      setClosetJumpScare(true)
      setIsFlashlightActive(false)
      console.log('CLOSET JUMPSCARE TRIGGERED')
      scheduleGameEnding()
      return
    }

    if (scene === 'bedroom') {
      const clickedBedroom = isPointInsideArea(
        clickX,
        clickY,
        BEDROOM_AREA,
      )

      if (!clickedBedroom || !bedroomFound || bedroomJumpScare) {
        return
      }

      if (bedroomFoundTimerRef.current !== null) {
        window.clearTimeout(bedroomFoundTimerRef.current)
        bedroomFoundTimerRef.current = null
      }

      const audio = jumpAudioRef.current

      if (audio) {
        audio.currentTime = 0
        audio.play().catch((error) => {
          console.warn('Jump scare audio failed:', error)
        })
      }

      setBedroomFoundFlash(false)
      setBedroomJumpScare(true)
      setIsFlashlightActive(false)
      console.log('BEDROOM JUMPSCARE TRIGGERED')
      scheduleClosetTransition()
      return
    }

    if (scene !== 'livingroom' || jumpScare) {
      return
    }

    const clickedTV = isPointInsideArea(clickX, clickY, TV_AREA)

    if (!clickedTV || !hasFoundShadow) {
      return
    }

    triggerJumpScare()
  }

  return (
    <main className="shadow-page">
      <div
        ref={stageRef}
        className={`shadow-stage${isFlashlightActive ? ' is-flashlight-active' : ''}${gameEnding ? ' is-game-ending' : ''}`}
        style={{
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleStageClick}
      >
        <img
          className={`shadow-scene${bedroomJumpScare ? ' bedroom-jump-scene' : ''}${closetJumpScare ? ' closet-jump-scene' : ''}`}
          src={sceneBackground}
          alt=""
        />
        {scene === 'livingroom' && !jumpScare && isShadowFlashing && (
          <img
            className="shadow-scene shadow-found-flash"
            src={assetPath('assets/shadow/livingroom-found.png')}
            alt=""
            onAnimationEnd={() => setIsShadowFlashing(false)}
          />
        )}
        {scene === 'bedroom' && !bedroomJumpScare && bedroomFoundFlash && (
          <img
            className="shadow-scene shadow-found-flash"
            src={assetPath('assets/shadow/bedroom-found.PNG')}
            alt=""
          />
        )}
        {scene === 'closet' && !closetJumpScare && closetFoundFlash && (
          <img
            className="shadow-scene shadow-found-flash"
            src={assetPath('assets/shadow/closet-found.PNG')}
            alt=""
          />
        )}
        {!jumpScare &&
          !bedroomJumpScare &&
          !closetJumpScare &&
          !(scene === 'bedroom' && bedroomFoundFlash) &&
          !(scene === 'closet' && closetFoundFlash) && (
          <div className="shadow-darkness" aria-hidden="true" />
        )}
        {!gameEnding && scene === 'livingroom' && !jumpScare && SHOW_SHADOW_DEBUG && (
          <div
            className="shadow-debug-tv"
            style={{
              left: TV_AREA.left,
              top: TV_AREA.top,
              width: TV_AREA.width,
              height: TV_AREA.height,
            }}
            aria-hidden="true"
          />
        )}
        {scene === 'livingroom' && jumpScare && (
          <div className="livingroom-monster-wrapper" aria-hidden="true">
            <img
              src={assetPath('assets/shadow/livingroom-monster.png')}
              className="livingroom-monster-image"
              alt=""
            />
          </div>
        )}
        {!gameEnding && scene === 'bedroom' && !bedroomJumpScare && SHOW_BEDROOM_DEBUG && (
          <div
            className="shadow-debug-bedroom"
            style={{
              left: BEDROOM_AREA.left,
              top: BEDROOM_AREA.top,
              width: BEDROOM_AREA.width,
              height: BEDROOM_AREA.height,
            }}
            aria-hidden="true"
          />
        )}
        {!gameEnding && scene === 'closet' && !closetJumpScare && SHOW_CLOSET_DEBUG && (
          <div
            className="shadow-debug-closet"
            style={{
              left: CLOSET_AREA.left,
              top: CLOSET_AREA.top,
              width: CLOSET_AREA.width,
              height: CLOSET_AREA.height,
            }}
            aria-hidden="true"
          />
        )}
        <div
          className={`scene-transition${transitioning ? ' active' : ''}`}
          aria-hidden="true"
        />
        <div
          className={`ending-blackout${endingBlack ? ' active' : ''}`}
          aria-hidden="true"
        />
        {showEndingText && (
          <button
            type="button"
            className="shadow-ending"
            onClick={handleEndingClick}
          >
            FOUND YOU
          </button>
        )}
      </div>
    </main>
  )
}

export default ShadowPage
