import { Link } from 'react-router'
import { Card } from './Card.tsx'

export type LinkItem = { to: string; title: string; description?: string }

/** A card with one tappable row per link. */
export function LinkList({ items }: { items: LinkItem[] }) {
  return (
    <Card className="p-0!">
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
              <span>
                <span className="block font-semibold">{item.title}</span>
                {item.description && (
                  <span className="block text-sm text-secondary">{item.description}</span>
                )}
              </span>
              <span aria-hidden="true" className="text-xl text-secondary">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
