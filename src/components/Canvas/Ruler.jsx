import React from 'react'
import styles from './Ruler.module.css'

const RULER_HEIGHT = 20
const BAND_LABEL_WIDTH = 80

export default function Ruler({ zoom, canvasWidth }) {
  const totalWidth = Math.ceil(canvasWidth * zoom)
  const step = zoom >= 1.5 ? 10 : zoom >= 0.75 ? 20 : 50
  const marks = []

  for (let px = 0; px <= canvasWidth; px += step) {
    const x = Math.round(px * zoom) + BAND_LABEL_WIDTH
    const isMajor = px % (step * 5) === 0
    marks.push({ x, px, isMajor })
  }

  return (
    <div className={styles.rulerWrapper}>
      {/* Köşe boşluk */}
      <div className={styles.corner} style={{ width: BAND_LABEL_WIDTH }} />

      {/* Yatay cetvel */}
      <div className={styles.ruler} style={{ width: totalWidth + BAND_LABEL_WIDTH }}>
        <svg width={totalWidth + BAND_LABEL_WIDTH} height={RULER_HEIGHT}>
          <rect width="100%" height="100%" fill="#1e293b" />
          {marks.map(({ x, px, isMajor }) => (
            <g key={px}>
              <line
                x1={x} y1={isMajor ? 8 : 13}
                x2={x} y2={RULER_HEIGHT}
                stroke="#475569"
                strokeWidth={isMajor ? 1 : 0.5}
              />
              {isMajor && px > 0 && (
                <text x={x + 2} y={9} fontSize={7} fill="#64748b" fontFamily="monospace">
                  {px}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
