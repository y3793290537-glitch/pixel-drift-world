import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { assetPath } from './assetPath.js'
import './index.css'

document.documentElement.style.setProperty(
  '--home-reference-image',
  `url("${assetPath('assets/home-reference-clean-menu.png')}")`,
)
document.documentElement.style.setProperty(
  '--unknown-icon-image',
  `url("${assetPath('assets/home-icons/unknown.png')}")`,
)
document.documentElement.style.setProperty(
  '--camera-frame-image',
  `url("${assetPath('assets/camera/camera-frame.png')}")`,
)
document.documentElement.style.setProperty(
  '--play-select-image',
  `url("${assetPath('assets/play/game-select.png')}")`,
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
