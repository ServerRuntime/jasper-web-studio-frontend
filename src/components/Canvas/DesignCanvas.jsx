import React, { useRef, useEffect, useCallback } from 'react'
import { useReportStore } from '../../store/useReportStore'
import { useCanvasStore } from '../../store/useCanvasStore'
import BandRow from './BandRow'
import Ruler from './Ruler'
import ZoomToolbar from './ZoomToolbar'
import styles from './DesignCanvas.module.css'

export default function DesignCanvas() {
  const { bands, pageWidth, marginLeft, marginRight,
    selectedBandId, selectedElementId,
    selectElement, clearSelection, addElement, updateElement } = useReportStore()

  const { zoom, showRuler, showGrid, gridSize, clearSelection: clearMulti,
    selectedIds, setClipboard, getClipboard } = useCanvasStore()

  const canvasWidth = pageWidth - marginLeft - marginRight
  const canvasRef = useRef(null)

  // ── Klavye kısayolları ──────────────────────────────────────────────────
  const handleKeyDown = useCallback((e) => {
    const active = document.activeElement
    // Input/textarea odaklanmışsa kısayolları engelle
    if (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT') return

    // Delete / Backspace → seçili elementleri sil
    if (e.key === 'Delete' || e.key === 'Backspace') {
      const { removeElement } = useReportStore.getState()
      if (selectedIds.length > 0) {
        selectedIds.forEach(({ bandId, elementId }) => removeElement(bandId, elementId))
        clearMulti()
      } else if (selectedBandId && selectedElementId) {
        removeElement(selectedBandId, selectedElementId)
        clearSelection()
      }
    }

    // Ctrl+C → kopyala
    if (e.ctrlKey && e.key === 'c') {
      const { bands } = useReportStore.getState()
      const items = selectedIds.length > 0
        ? selectedIds.map(({ bandId, elementId }) => {
            const band = bands.find(b => b.id === bandId)
            const el = band?.elements.find(e => e.id === elementId)
            return el ? { ...el, _fromBand: bandId } : null
          }).filter(Boolean)
        : selectedBandId && selectedElementId
          ? (() => {
              const band = bands.find(b => b.id === selectedBandId)
              const el = band?.elements.find(e => e.id === selectedElementId)
              return el ? [{ ...el, _fromBand: selectedBandId }] : []
            })()
          : []
      if (items.length > 0) setClipboard(items)
    }

    // Ctrl+V → yapıştır
    if (e.ctrlKey && e.key === 'v') {
      const { addElement } = useReportStore.getState()
      const items = getClipboard()
      items.forEach(item => {
        const { id, _fromBand, ...rest } = item
        addElement(_fromBand, { ...rest, x: (rest.x || 0) + 10, y: (rest.y || 0) + 10 })
      })
    }

    // Ctrl+A → hepsini seç
    if (e.ctrlKey && e.key === 'a') {
      e.preventDefault()
      const { bands, selectElement } = useReportStore.getState()
      const { setSelectedIds } = useCanvasStore.getState()
      const allIds = []
      bands.forEach(band => {
        band.elements.forEach(el => {
          allIds.push({ bandId: band.id, elementId: el.id })
        })
      })
      setSelectedIds(allIds)
    }

    // Ok tuşları → seçili elementi 1px (shift=10px) hareket ettir
    const ARROW_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
    if (ARROW_KEYS.includes(e.key) && (selectedBandId && selectedElementId)) {
      e.preventDefault()
      const step = e.shiftKey ? 10 : 1
      const { updateElement } = useReportStore.getState()
      const band = bands.find(b => b.id === selectedBandId)
      const el = band?.elements.find(e => e.id === selectedElementId)
      if (el) {
        const dx = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0
        const dy = e.key === 'ArrowDown'  ? step : e.key === 'ArrowUp'   ? -step : 0
        updateElement(selectedBandId, selectedElementId, {
          x: Math.max(0, (el.x || 0) + dx),
          y: Math.max(0, (el.y || 0) + dy),
        })
      }
    }

    // Escape → seçimi kaldır
    if (e.key === 'Escape') {
      clearSelection()
      clearMulti()
    }
  }, [selectedBandId, selectedElementId, selectedIds, clearSelection, clearMulti, setClipboard, getClipboard])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const handleCanvasClick = (e) => {
    if (e.target === e.currentTarget || e.target.classList.contains(styles.canvasInner)) {
      clearSelection()
      clearMulti()
    }
  }

  return (
    <div className={styles.wrapper}>
      <ZoomToolbar />
      <div className={styles.canvasOuter}>
        {showRuler && <Ruler zoom={zoom} canvasWidth={canvasWidth} />}
        <div
          ref={canvasRef}
          className={styles.canvasArea}
          onClick={handleCanvasClick}
        >
          <div
            className={styles.canvasInner}
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
              width: canvasWidth + 100,
            }}
          >
            {/* Grid overlay */}
            {showGrid && (
              <div
                className={styles.gridOverlay}
                style={{
                  backgroundSize: `${gridSize}px ${gridSize}px`,
                  width: canvasWidth,
                  marginLeft: 80,
                }}
              />
            )}

            {bands.map(band => (
              <BandRow key={band.id} band={band} canvasWidth={canvasWidth} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
