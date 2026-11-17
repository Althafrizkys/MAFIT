import { useEffect, useState } from 'react'
import Spike from './spike/Spike.tsx'

function App() {
  // TEMPORARY: spike page reachable via /#spike (removed after Step 0.3).
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  if (hash === '#spike') return <Spike />

  return (
    <main className="app-placeholder">
      <h1>MAFIT</h1>
      <p>Track your nutrition. Train with purpose. Measure your progress.</p>
      <a href="#spike">technical spike</a>
    </main>
  )
}

export default App
