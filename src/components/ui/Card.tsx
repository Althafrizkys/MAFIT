import type { HTMLAttributes } from 'react'

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`glass rounded-card p-4 ${className}`}
      {...props}
    />
  )
}
