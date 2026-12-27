export interface TooltipRow {
  label: string
  value: string
  /** Classe CSS de la clé de couleur, absente pour une ligne sans série. */
  series?: string
}

interface Props {
  x: number
  y: number
  width: number
  title: string
  rows: TooltipRow[]
}

const GAP = 14

/** Info-bulle à côté du point survolé, du côté où il y a de la place. */
export function Tooltip({ x, y, width, title, rows }: Props) {
  const side = x > width / 2 ? { right: width - x + GAP } : { left: x + GAP }
  return (
    <div className="tooltip" style={{ ...side, top: y }} role="status">
      <p className="tooltip-title">{title}</p>
      {rows.map((row) => (
        <p key={row.label} className="tooltip-row">
          {row.series && <span className={`key ${row.series}`} aria-hidden />}
          <strong>{row.value}</strong>
          <span>{row.label}</span>
        </p>
      ))}
    </div>
  )
}
