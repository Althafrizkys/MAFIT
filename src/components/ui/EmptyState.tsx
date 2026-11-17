import { Card } from './Card.tsx'

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <Card className="py-8 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-secondary">{description}</p>
    </Card>
  )
}
