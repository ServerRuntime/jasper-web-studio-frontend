import React, { useRef } from 'react'
import { useReportStore } from '../../store/useReportStore'
import { useCanvasStore } from '../../store/useCanvasStore'

export default function ReportElement({ element, bandId }) {
  const { updateElement, selectElement, clearSelection } = useReportStore()
  const { snap, isSelected, addToSelection, clearSelection: clearMulti, selectedIds } = useCanvasStore()

  const selected = isSelected(bandId, element.id)
  const elRef = useRef(null)

  // ── Taşıma (drag) ───────────────────────────────────────────────────────
  const handleMouseDown = (e) => {
    if (e.button !== 0) return
    e.stopPropagation()

    // Shift+click → çoklu seçime ekle
    if (e.shiftKey) {
      addToSelection(bandId, element.id)
      return
    }

    // Normal click → tek seçim
    selectElement(bandId, element.id)
    clearMulti()

    const startMouseX = e.clientX
    const startMouseY = e.clientY
    const startX = element.x || 0
    const startY = element.y || 0
    let moved = false

    const onMove = (moveE) => {
      const dx = moveE.clientX - startMouseX
      const dy = moveE.clientY - startMouseY
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true

      // Çoklu seçimde hepsini taşı
      if (selectedIds.length > 1 && selectedIds.some(x => x.bandId === bandId && x.elementId === element.id)) {
        const { bands } = useReportStore.getState()
        selectedIds.forEach(({ bandId: bId, elementId: eId }) => {
          const band = bands.find(b => b.id === bId)
          const el = band?.elements.find(e => e.id === eId)
          if (el) {
            updateElement(bId, eId, {
              x: Math.max(0, snap((el.x || 0) + dx)),
              y: Math.max(0, snap((el.y || 0) + dy)),
            })
          }
        })
      } else {
        updateElement(bandId, element.id, {
          x: Math.max(0, snap(startX + dx)),
          y: Math.max(0, snap(startY + dy)),
        })
      }
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  // ── Resize (sağ-alt köşe) ───────────────────────────────────────────────
  const handleResizeMouseDown = (e) => {
    e.stopPropagation()
    e.preventDefault()
    const startX = e.clientX
    const startY = e.clientY
    const startW = element.width || 100
    const startH = element.height || 20

    const onMove = (moveE) => {
      updateElement(bandId, element.id, {
        width:  Math.max(10, snap(startW + moveE.clientX - startX)),
        height: Math.max(5,  snap(startH + moveE.clientY - startY)),
      })
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const containerStyle = {
    position: 'absolute',
    left: element.x || 0,
    top:  element.y || 0,
    width:  element.width  || 100,
    height: element.height || 20,
    cursor: 'move',
    userSelect: 'none',
    zIndex: selected ? 10 : 1,
    outline: selected ? '2px solid #3b82f6' : '1px solid transparent',
    outlineOffset: selected ? '0px' : '0px',
    boxSizing: 'border-box',
  }

  return (
    <div ref={elRef} style={containerStyle} onMouseDown={handleMouseDown}>
      {renderContent(element)}

      {/* Resize handle — sadece seçiliyken */}
      {selected && (
        <>
          {/* Sağ-alt */}
          <ResizeHandle pos="se" onMouseDown={handleResizeMouseDown} />
          {/* Sağ-orta */}
          <ResizeHandle pos="e" onMouseDown={(e) => {
            e.stopPropagation(); e.preventDefault()
            const startX = e.clientX
            const startW = element.width || 100
            const onMove = (mv) => updateElement(bandId, element.id, { width: Math.max(10, snap(startW + mv.clientX - startX)) })
            const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
            window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp)
          }} />
          {/* Alt-orta */}
          <ResizeHandle pos="s" onMouseDown={(e) => {
            e.stopPropagation(); e.preventDefault()
            const startY = e.clientY
            const startH = element.height || 20
            const onMove = (mv) => updateElement(bandId, element.id, { height: Math.max(5, snap(startH + mv.clientY - startY)) })
            const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
            window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp)
          }} />
        </>
      )}
    </div>
  )
}

// ── Resize handle bileşeni ───────────────────────────────────────────────
function ResizeHandle({ pos, onMouseDown }) {
  const SIZE = 7
  const style = {
    position: 'absolute',
    width: SIZE, height: SIZE,
    background: '#3b82f6',
    border: '1px solid #fff',
    borderRadius: 1,
    zIndex: 20,
    ...{
      se: { right:  -SIZE/2, bottom: -SIZE/2, cursor: 'se-resize' },
      e:  { right:  -SIZE/2, top: '50%', marginTop: -SIZE/2, cursor: 'e-resize' },
      s:  { bottom: -SIZE/2, left: '50%', marginLeft: -SIZE/2, cursor: 's-resize' },
    }[pos],
  }
  return <div style={style} onMouseDown={onMouseDown} />
}

// ── Element render ───────────────────────────────────────────────────────
function renderContent(el) {
  const base = { width: '100%', height: '100%', overflow: 'hidden', boxSizing: 'border-box' }

  switch (el.type) {
    case 'staticText':
      return (
        <div style={{
          ...base,
          fontSize: el.fontSize || 12,
          fontWeight: el.bold ? 'bold' : 'normal',
          fontStyle: el.italic ? 'italic' : 'normal',
          textDecoration: el.underline ? 'underline' : 'none',
          color: el.foreColor || '#1a1a2e',
          display: 'flex',
          alignItems: alignMap(el.vAlign),
          justifyContent: justifyMap(el.hAlign),
          padding: '0 2px',
          background: el.backColor || 'transparent',
        }}>
          {el.text || 'Static Text'}
        </div>
      )

    case 'textField':
      return (
        <div style={{
          ...base,
          background: '#dbeafe',
          border: '1px solid #93c5fd',
          borderRadius: 2,
          fontSize: el.fontSize || 11,
          fontWeight: el.bold ? 'bold' : 'normal',
          display: 'flex',
          alignItems: alignMap(el.vAlign),
          justifyContent: justifyMap(el.hAlign),
          padding: '0 4px',
          color: '#1d4ed8',
          fontFamily: 'monospace',
        }}>
          {el.expression || '$F{field}'}
        </div>
      )

    case 'line':
      return (
        <div style={{
          width: '100%',
          height: el.lineWidth || 1,
          marginTop: Math.max(0, ((el.height || 1) - (el.lineWidth || 1)) / 2),
          background: el.foreColor || '#334155',
        }} />
      )

    case 'rectangle':
      return (
        <div style={{
          ...base,
          border: `${el.lineWidth || 0.5}px solid ${el.foreColor || '#334155'}`,
          borderRadius: el.radius || 0,
          background: el.backColor || 'transparent',
        }} />
      )

    case 'ellipse':
      return (
        <div style={{
          ...base,
          border: `${el.lineWidth || 0.5}px solid ${el.foreColor || '#334155'}`,
          borderRadius: '50%',
          background: el.backColor || 'transparent',
        }} />
      )

    case 'image':
      return (
        <div style={{ ...base, background: '#f1f5f9', border: '1px dashed #94a3b8',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, color: '#64748b', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 16 }}>🖼️</span>
          <span style={{ fontSize: 8 }}>{el.expression || 'Image'}</span>
        </div>
      )

    case 'chart':
      return (
        <div style={{ ...base, background: '#fefce8', border: '1px dashed #fbbf24',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, color: '#92400e', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 16 }}>📊</span>
          <span style={{ fontSize: 8 }}>{el.chartType || 'Chart'}</span>
        </div>
      )

    case 'table':
      return (
        <div style={{ ...base, background: '#f0fdf4', border: '1px dashed #22c55e',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9, color: '#166534' }}>
          📋 Table
        </div>
      )

    case 'crosstab':
      return (
        <div style={{ ...base, background: '#eff6ff', border: '1px dashed #3b82f6',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9, color: '#1d4ed8' }}>
          ⊞ Crosstab
        </div>
      )

    case 'subreport':
      return (
        <div style={{ ...base, background: '#fdf4ff', border: '1px dashed #d946ef',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9, color: '#86198f' }}>
          ↩ Subreport
        </div>
      )

    case 'barcode':
      return (
        <div style={{ ...base, background: '#f8fafc', border: '1px dashed #475569',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9, color: '#334155', flexDirection: 'column', gap: 1 }}>
          <span style={{ fontSize: 14, letterSpacing: 2 }}>▐▌▐▌▐▌</span>
          <span style={{ fontSize: 7 }}>{el.barcodeType || 'Code128'}</span>
        </div>
      )

    case 'break':
      return (
        <div style={{ ...base, borderTop: '2px dashed #94a3b8',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 8, color: '#94a3b8' }}>
          — Page Break —
        </div>
      )

    default:
      return (
        <div style={{ ...base, background: '#f1f5f9', border: '1px dashed #94a3b8',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9, color: '#64748b' }}>
          {el.type}
        </div>
      )
  }
}

function alignMap(v) {
  return { Top: 'flex-start', Middle: 'center', Bottom: 'flex-end' }[v] || 'center'
}

function justifyMap(h) {
  return { Left: 'flex-start', Center: 'center', Right: 'flex-end', Justified: 'space-between' }[h] || 'flex-start'
}
