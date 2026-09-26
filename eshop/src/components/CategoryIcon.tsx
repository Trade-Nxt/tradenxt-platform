// Minimal line-art icons per category. Stroke-only, inherit currentColor so
// they stay neutral grayscale. Replaces the old colored letter-tiles.

type IconProps = { className?: string }

const base = {
  width: 40,
  height: 40,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function Fasteners(p: IconProps) {
  // Hex bolt: hex head + threaded shank
  return (
    <svg {...base} className={p.className} aria-hidden="true">
      <path d="M9 4.2 6 6v3l3 1.8 3-1.8V6z" />
      <path d="M9 10.8v9" />
      <path d="M7.2 13h3.6M7.2 15.4h3.6M7.2 17.8h3.6" />
      <path d="M14 8h5M14 11h5M16 8v6a1.5 1.5 0 0 0 3 0V8" />
    </svg>
  )
}

function PowerTools(p: IconProps) {
  // Drill silhouette
  return (
    <svg {...base} className={p.className} aria-hidden="true">
      <path d="M3 8h9l2 2v2l-2 2H6l-1 3H4a1 1 0 0 1-1-1z" />
      <path d="M14 10h4l2-1v4l-2-1h-4" />
      <path d="M6 15v3" />
    </svg>
  )
}

function Safety(p: IconProps) {
  // Hard hat
  return (
    <svg {...base} className={p.className} aria-hidden="true">
      <path d="M4 16a8 8 0 0 1 16 0" />
      <path d="M3 16h18v1.5H3z" />
      <path d="M10 8.2V6a2 2 0 0 1 4 0v2.2" />
      <path d="M12 8v3" />
    </svg>
  )
}

function Electrical(p: IconProps) {
  // Lightning bolt in circle
  return (
    <svg {...base} className={p.className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12.8 7.5 9.5 12.6h2.8l-1 3.9 3.7-5.3h-2.8z" />
    </svg>
  )
}

function Adhesives(p: IconProps) {
  // Cartridge / tube
  return (
    <svg {...base} className={p.className} aria-hidden="true">
      <rect x="6" y="8" width="10" height="9" rx="1.4" />
      <path d="M16 10.5h2.4l1.6 1.5-1.6 1.5H16" />
      <path d="M9 8V6.4A1.4 1.4 0 0 1 10.4 5h1.2A1.4 1.4 0 0 1 13 6.4V8" />
      <path d="M8.5 20h5" />
    </svg>
  )
}

function MaterialHandling(p: IconProps) {
  // Pallet / forklift forks
  return (
    <svg {...base} className={p.className} aria-hidden="true">
      <rect x="4" y="6" width="12" height="6" rx="1" />
      <path d="M4 15h16" />
      <path d="M6 15v3M18 15v3" />
      <path d="M18 9h2v6" />
    </svg>
  )
}

function Generic(p: IconProps) {
  return (
    <svg {...base} className={p.className} aria-hidden="true">
      <rect x="5" y="5" width="14" height="14" rx="2" />
      <path d="M9 9h6v6H9z" />
    </svg>
  )
}

const MAP: Record<string, (p: IconProps) => JSX.Element> = {
  Fasteners,
  'Power Tools': PowerTools,
  Safety,
  Electrical,
  Adhesives,
  'Material Handling': MaterialHandling,
}

export function CategoryIcon({
  category,
  className,
}: {
  category: string
  className?: string
}) {
  const Icon = MAP[category] ?? Generic
  return <Icon className={className} />
}
