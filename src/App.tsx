import { Button } from './components/ui/Button.tsx'
import { Card } from './components/ui/Card.tsx'
import { ThemeSwitcher } from './components/ui/ThemeSwitcher.tsx'

// TEMPORARY design-system preview. Replaced by the tab navigation in Step 0.5.
function App() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
      <header>
        <h1 className="text-3xl font-bold tracking-widest text-accent-ink">MAFIT</h1>
        <p className="text-secondary">Track your nutrition. Train with purpose. Measure your progress.</p>
      </header>

      <Card>
        <p className="text-sm text-secondary">Calories today</p>
        <p className="text-3xl font-bold">
          1,840 <span className="text-base font-normal text-secondary">kcal</span>
        </p>
        <p className="mt-1 text-sm text-muted">Muted: non-essential hint text</p>
      </Card>

      <div className="flex gap-2">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">Theme</h2>
        <ThemeSwitcher />
      </section>
    </main>
  )
}

export default App
