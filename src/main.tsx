import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.tsx'
import { initViewportNudge } from './lib/viewport.ts'
import { initTheme } from './theme/theme.ts'

initTheme()
initViewportNudge()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
