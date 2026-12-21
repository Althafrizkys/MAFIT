import type { ReactNode } from 'react'

type IconProps = { size?: number }

function Icon({ size = 24, strokeWidth = 1.75, children }: IconProps & { strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const HomeIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </Icon>
)

export const NutritionIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M5 3v6a2.5 2.5 0 0 0 5 0V3M7.5 3v18M17 3c-2 1.5-3 4-3 7 0 2 1 3.5 3 4v7" />
  </Icon>
)

export const TrainingIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
  </Icon>
)

export const ProgressIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M4 4v16h16M8 15l3-4 3 2 5-7" />
  </Icon>
)

export const ProfileIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
)

// Home quick actions and card links (docs/glass-ui-design.md, 4.6).

export const PlusIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size} strokeWidth={2.2}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)

export const PlayIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size} strokeWidth={2.2}>
    <path d="M8 5.5v13l11-6.5z" />
  </Icon>
)

export const ScaleIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size} strokeWidth={2.2}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <path d="M8.5 10a5 5 0 0 1 7 0M12 10l1.5-1.5" />
  </Icon>
)

export const ChevronIcon = ({ size = 18 }: IconProps) => (
  <Icon size={size} strokeWidth={2.2}>
    <path d="M9 6l6 6-6 6" />
  </Icon>
)

/** Settings: a gear (drawn for MAFIT). */
export const SettingsIcon = ({ size }: IconProps) => (
  <Icon size={size} strokeWidth={2}>
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M19.00 12.00L21.50 12.00M16.95 16.95L18.72 18.72M12.00 19.00L12.00 21.50M7.05 16.95L5.28 18.72M5.00 12.00L2.50 12.00M7.05 7.05L5.28 5.28M12.00 5.00L12.00 2.50M16.95 7.05L18.72 5.28" />
  </Icon>
)
