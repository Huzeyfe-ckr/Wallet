import { ChartLine, Table2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export interface ChartTable {
  columns: string[]
  rows: string[][]
}

interface Props {
  title: string
  subtitle?: string
  /** Les mêmes chiffres en tableau, pour qui ne peut pas lire le graphique. */
  table: ChartTable
  /** Occupe la moitié de la largeur sur grand écran. */
  half?: boolean
  children: ReactNode
}

export function ChartCard({ title, subtitle, table, half, children }: Props) {
  const [asTable, setAsTable] = useState(false)

  return (
    <figure className={`card chart-card${half ? ' half' : ''}`}>
      <figcaption>
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={() => setAsTable(!asTable)}
          aria-pressed={asTable}
          aria-label={asTable ? `${title} : voir le graphique` : `${title} : voir le tableau`}
          title={asTable ? 'Voir le graphique' : 'Voir le tableau'}
        >
          {asTable ? <ChartLine size={20} aria-hidden /> : <Table2 size={20} aria-hidden />}
        </button>
      </figcaption>
      {asTable ? (
        <div className="table-scroll" tabIndex={0} role="region" aria-label={title}>
          <table>
            <thead>
              <tr>
                {table.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) =>
                    index === 0 ? (
                      <th key={index} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={index}>{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </figure>
  )
}
