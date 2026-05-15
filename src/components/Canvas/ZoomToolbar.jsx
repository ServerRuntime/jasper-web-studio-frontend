import React from 'react'
import { useCanvasStore } from '../../store/useCanvasStore'
import styles from './ZoomToolbar.module.css'

export default function ZoomToolbar() {
  const { zoom, zoomIn, zoomOut, resetZoom,
    showGrid, toggleGrid,
    snapToGrid, toggleSnap,
    showRuler, toggleRuler,
    gridSize, setGridSize } = useCanvasStore()

  return (
    <div className={styles.toolbar}>
      {/* Zoom */}
      <div className={styles.group}>
        <button className={styles.btn} onClick={zoomOut} title="Uzaklaştır (Ctrl+-)">−</button>
        <button className={styles.zoomLabel} onClick={resetZoom} title="100%'e sıfırla">
          {Math.round(zoom * 100)}%
        </button>
        <button className={styles.btn} onClick={zoomIn} title="Yaklaştır (Ctrl++)">+</button>
      </div>

      <div className={styles.sep} />

      {/* Grid */}
      <div className={styles.group}>
        <button
          className={`${styles.btn} ${showGrid ? styles.active : ''}`}
          onClick={toggleGrid} title="Grid göster/gizle"
        >
          ⊞ Grid
        </button>
        <button
          className={`${styles.btn} ${snapToGrid ? styles.active : ''}`}
          onClick={toggleSnap} title="Snap to grid"
        >
          🧲 Snap
        </button>
        <select
          className={styles.select}
          value={gridSize}
          onChange={e => setGridSize(parseInt(e.target.value))}
          title="Grid boyutu"
        >
          <option value={5}>5px</option>
          <option value={10}>10px</option>
          <option value={15}>15px</option>
          <option value={20}>20px</option>
        </select>
      </div>

      <div className={styles.sep} />

      {/* Ruler */}
      <button
        className={`${styles.btn} ${showRuler ? styles.active : ''}`}
        onClick={toggleRuler} title="Cetvel göster/gizle"
      >
        📏 Cetvel
      </button>

      <div className={styles.sep} />

      {/* Kısayollar ipucu */}
      <span className={styles.hint}>
        Del: Sil · Ctrl+C/V: Kopyala/Yapıştır · Ctrl+A: Hepsini Seç · ←↑→↓: Taşı (Shift=10px)
      </span>
    </div>
  )
}
