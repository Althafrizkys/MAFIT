import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.tsx'
import { takeEmailLink } from './lib/authRedirect.ts'
import { startAutoUpdate } from './lib/autoUpdate.ts'
import { initTheme } from './theme/theme.ts'

initTheme()
const emailLink = takeEmailLink(window.location, window.history)

// Not while a reset link is open: a reload would lose the link, which works only once.
if (!emailLink && 'serviceWorker' in navigator) {
  startAutoUpdate({ worker: navigator.serviceWorker, doc: document, reload: () => location.reload() })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App emailLink={emailLink} />
  </StrictMode>,
)
