function parseAltitudeFeet(raw = '') {
  const matches = String(raw).match(/[\d,]+/g)
  if (!matches || !matches.length) return null
  const numbers = matches
    .map((m) => Number(m.replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0)
  return numbers.length ? Math.max(...numbers) : null
}

export default function ElevationProfile({ itinerary = [], maxAltitude = '' }) {
  const points = itinerary
    .map((day) => ({
      day: day.day_number,
      title: day.title,
      feet: parseAltitudeFeet(day.altitude),
    }))
    .filter((p) => p.feet !== null)

  if (points.length < 3) return null

  const minFt = Math.min(...points.map((p) => p.feet))
  const maxFt = Math.max(...points.map((p) => p.feet))
  const span = Math.max(1000, maxFt - minFt)

  const width = 640
  const height = 190
  const padX = 36
  const padTop = 34
  const padBottom = 34
  const plotW = width - padX * 2
  const plotH = height - padTop - padBottom

  const coords = points.map((pt, idx) => {
    const x = padX + (idx / (points.length - 1)) * plotW
    const y = padTop + plotH - ((pt.feet - minFt) / span) * plotH
    return { ...pt, x, y }
  })

  const peakIndex = coords.reduce((best, cur, idx, arr) => (cur.feet > arr[best].feet ? idx : best), 0)
  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ')
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padBottom).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padBottom).toFixed(1)} Z`

  return (
    <div className="elevation-profile-card">
      <div className="elevation-profile-head">
        <div>
          <span className="elevation-kicker">Altitude Curve</span>
          <h3>Day-by-Day Elevation Profile</h3>
        </div>
        <span className="elevation-peak-badge">
          Peak: {maxAltitude || `${maxFt.toLocaleString('en-IN')} ft`}
        </span>
      </div>

      <div className="elevation-svg-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Trek elevation profile chart">
          <defs>
            <linearGradient id="htElevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E26D2D" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#E26D2D" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          <line x1={padX} y1={padTop} x2={width - padX} y2={padTop} stroke="#E2DDD1" strokeDasharray="4 4" />
          <line x1={padX} y1={padTop + plotH / 2} x2={width - padX} y2={padTop + plotH / 2} stroke="#E2DDD1" strokeDasharray="4 4" />
          <line x1={padX} y1={height - padBottom} x2={width - padX} y2={height - padBottom} stroke="#E2DDD1" />

          <path d={areaPath} fill="url(#htElevFill)" />
          <path d={linePath} fill="none" stroke="#E26D2D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

          {coords.map((pt, idx) => {
            const isPeak = idx === peakIndex
            return (
              <g key={pt.day}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isPeak ? 6 : 4}
                  fill={isPeak ? '#0F2622' : '#FFFFFF'}
                  stroke="#E26D2D"
                  strokeWidth={isPeak ? 3 : 2.2}
                />
                {isPeak && (
                  <text
                    x={pt.x}
                    y={Math.max(16, pt.y - 12)}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#0F2622"
                  >
                    {pt.feet.toLocaleString('en-IN')} ft
                  </text>
                )}
                <text
                  x={pt.x}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#556662"
                >
                  D{pt.day}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
