import type { ReactNode } from 'react'

export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-md px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)]">
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      <div className="flex flex-col gap-4">{children}</div>
    </main>
  )
}
