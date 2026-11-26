import { useEffect, useRef, useState, type ReactNode } from 'react'

export const formatRupeesAdmin = (paise: number) =>
  `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: paise % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`

const shortDay = (isoDay: string) => {
  const parts = isoDay.split('-')
  if (parts.length < 3) return isoDay
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${Number(parts[2])} ${months[Number(parts[1]) - 1] || ''}`
}

function useContainerWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement | null>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(Math.floor(el.clientWidth)))
    ro.observe(el)
    setW(Math.floor(el.clientWidth))
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

export const EmptyState = ({ children = 'No records yet' }: { children?: ReactNode }) => (
  <div className="ad-empty">{children}</div>
)

function niceMax(v: number) {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}

export function DayChart({
  series,
  kind = 'line',
  fmt = (v) => String(v),
  color = 'var(--leaf)',
}: {
  series: Array<{ day: string; value: number }>
  kind?: 'line' | 'bar'
  fmt?: (v: number) => string
  color?: string
}) {
  const [ref, w] = useContainerWidth()
  const [hover, setHover] = useState<number | null>(null)
  const total = series.reduce((a, s) => a + s.value, 0)

  const H = 220
  const L = 50
  const R = 12
  const T = 14
  const B = 28
  const iw = Math.max(10, w - L - R)
  const ih = H - T - B
  const max = niceMax(Math.max(...series.map((s) => s.value), 0))
  const n = Math.max(1, series.length)

  const x = (i: number) => L + (kind === 'bar' ? (i + 0.5) * (iw / n) : n === 1 ? iw / 2 : (i * iw) / (n - 1))
  const y = (v: number) => T + ih - (v / max) * ih
  const step = Math.ceil(n / Math.max(2, Math.floor(iw / 64)))
  const pathD = series.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s.value).toFixed(1)}`).join(' ')

  return (
    <div ref={ref} className="ad-chart">
      {total === 0 ? (
        <EmptyState>No activity recorded in this window</EmptyState>
      ) : (
        w > 0 && (
          <svg width={w} height={H} role="img" onMouseLeave={() => setHover(null)}>
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line x1={L} x2={w - R} y1={y(max * t)} y2={y(max * t)} className="ad-grid" />
                <text x={L - 8} y={y(max * t) + 4} textAnchor="end" className="ad-axis num">
                  {fmt(max * t)}
                </text>
              </g>
            ))}

            {kind === 'line' && series.length > 0 && (
              <>
                <path d={`${pathD} L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z`} fill={color} opacity="0.14" />
                <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              </>
            )}

            {series.map((s, i) => {
              const bw = Math.max(4, Math.min(34, (iw / n) * 0.6))
              return (
                <g key={s.day} onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)}>
                  <rect x={x(i) - iw / n / 2} y={T} width={iw / n} height={ih} fill="transparent" />
                  {kind === 'bar' ? (
                    <rect
                      x={x(i) - bw / 2}
                      y={y(s.value)}
                      width={bw}
                      height={Math.max(0, y(0) - y(s.value))}
                      rx="4"
                      fill={color}
                      opacity={hover === i ? 1 : 0.85}
                    />
                  ) : (
                    <circle cx={x(i)} cy={y(s.value)} r={hover === i ? 4.5 : n <= 12 ? 3 : 0} fill={color} />
                  )}
                  {i % step === 0 && (
                    <text x={x(i)} y={H - 8} textAnchor="middle" className="ad-axis">
                      {shortDay(s.day)}
                    </text>
                  )}
                </g>
              )
            })}

            {hover !== null && series[hover] && (
              <g className="ad-tip">
                <rect x={Math.min(Math.max(x(hover), 68), w - 68) - 62} y={2} width="124" height="34" rx="8" />
                <text x={Math.min(Math.max(x(hover), 68), w - 68)} y={16} textAnchor="middle">
                  {shortDay(series[hover].day)}
                </text>
                <text x={Math.min(Math.max(x(hover), 68), w - 68)} y={30} textAnchor="middle" className="b num">
                  {fmt(series[hover].value)}
                </text>
              </g>
            )}
          </svg>
        )
      )}
    </div>
  )
}

export function SalesBars({
  rows,
}: {
  rows: Array<{ id: string; name: string; units: number; revenue: number }>
}) {
  const max = Math.max(...rows.map((r) => r.units), 0)
  if (!max) return <EmptyState>No paid formulation sales yet</EmptyState>
  return (
    <ul className="ad-bars">
      {rows.map((r) => (
        <li key={r.id}>
          <span className="n">{r.name}</span>
          <span className="t">
            <i style={{ width: `${(r.units / max) * 100}%` }} />
          </span>
          <span className="v num">
            {r.units} <small>· {formatRupeesAdmin(r.revenue)}</small>
          </span>
        </li>
      ))}
    </ul>
  )
}

const DONUT_COLORS = ['var(--ok)', 'var(--warn)', 'var(--bad)']

export function Donut({ rows }: { rows: Array<{ label: string; value: number }> }) {
  const total = rows.reduce((a, r) => a + r.value, 0)
  if (!total) return <EmptyState>No payments recorded yet</EmptyState>
  const R = 52
  const C = 2 * Math.PI * R
  let acc = 0

  return (
    <div className="ad-donut">
      <svg viewBox="0 0 140 140" width="146" height="146" role="img" aria-label="Payment distribution">
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line)" strokeWidth="18" />
        {rows.map((r, i) => {
          const len = (r.value / total) * C
          const off = -acc
          acc += len
          return r.value ? (
            <circle
              key={r.label}
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
              strokeWidth="18"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={off}
              transform="rotate(-90 70 70)"
            />
          ) : null
        })}
        <text x="70" y="68" textAnchor="middle" className="dn num">
          {total}
        </text>
        <text x="70" y="86" textAnchor="middle" className="ds">
          orders
        </text>
      </svg>
      <ul>
        {rows.map((r, i) => (
          <li key={r.label}>
            <i style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
            <span>{r.label}</span>
            <b className="num">{r.value}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}
