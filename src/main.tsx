import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.tsx'
import { clearAuthRedirect } from './lib/authRedirect.ts'
import { startAutoUpdate } from './lib/autoUpdate.ts'
import { initTheme } from './theme/theme.ts'

initTheme()
clearAuthRedirect(window.location, window.history)

if ('serviceWorker' in navigator) {
  startAutoUpdate({ worker: navigator.serviceWorker, doc: document, reload: () => location.reload() })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
