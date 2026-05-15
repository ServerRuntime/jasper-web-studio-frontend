import React, { useRef, useState } from 'react'
import { useReportStore } from '../../store/useReportStore'
import { useCanvasStore } from '../../store/useCanvasStore'
import ReportElement from './ReportElement'
import styles from './DesignCanvas.module.css'

const BAND_COLORS = {
  title:        '#fffbeb',
  pageHeader:   '#eff6ff',
  columnHeader: '#f0f9ff',
  detail:       '#ffffff',
  columnFooter: '#f0fdf4',
  pageFooter:   '#f0fdf4',
  summary:      '#fdf4ff',
  background:   '#f8fafc',
  noData:       '#fff1f2',
}

export default function BandRow({ band, canvasWidth }) {
  const { addElement, setBandHeight } = useReportStore()
  const { snap } = useCanvasStore()
  const [isDragOver, setIsDragOver] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const bandRef = useRef(null)

  // ── Drop handler ────────────────────────────────────────────────────────
  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    const data = e.dataTransfer.getData('application/jasper-element')
    if (!data) return

    const elementDef = JSON.parse(data)
    const rect = bandRef.current.getBoundingClientRect()
    const rawX = e.clientX - rect.left
    const rawY = e.clientY - rect.top

    addElement(band.id, {
      type: elementDef.type,
      x: Math.max(0, snap(rawX)),
      y: Math.max(0, snap(rawY)),
      ...elementDef.defaultProps,
    })
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    setIsDragOver(true)
  }

  const handleDragLeave = () => setIsDragOver(false)

  // ── Band yüksekliği sürükle ─────────────────────────────────────────────
  const handleResizeMouseDown = (e) => {
    e.stopPropagation()
    e.preventDefault()
    const startY = e.clientY
    const startHeight = band.height
    setIsResizing(true)

    const onMove = (moveE) => {
      const delta = moveE.clientY - startY
      setBandHeight(band.id, Math.max(10, startHeight + delta))
    }
    const onUp = () => {
      setIsResizing(false)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <div className={styles.bandWrapper}>
      <div className={styles.bandLabel}>{band.label}</div>
      <div
        ref={bandRef}
        className={`${styles.band} ${isDragOver ? styles.dragOver : ''}`}
        style={{
          height: band.height,
          width: canvasWidth,
          background: BAND_COLORS[band.type] || '#fff',
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={e => e.stopPropagation()}
      >
        {band.elements.map(el => (
          <ReportElement key={el.id} element={el} bandId={band.id} />
        ))}

        {/* Yükseklik göstergesi (resize sırasında) */}
        {isResizing && (
          <div className={styles.bandHeightLabel}>{band.height}px</div>
        )}
      </div>

      {/* Resize handle */}
      <div
        className={styles.bandResizeHandle}
        style={{ width: canvasWidth + 80 }}
        onMouseDown={handleResizeMouseDown}
        title={`${band.label} yüksekliğini ayarla (${band.height}px)`}
      />
    </div>
  )
}
