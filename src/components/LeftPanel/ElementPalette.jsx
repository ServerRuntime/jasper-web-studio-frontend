import React from 'react'
import styles from './LeftPanel.module.css'

const ELEMENTS = [
  { type: 'staticText',  label: 'Static Text',  icon: '🔤', defaultProps: { width: 100, height: 20, text: 'Metin', fontSize: 12 } },
  { type: 'textField',   label: 'Text Field',   icon: '📝', defaultProps: { width: 100, height: 20, expression: '""', fontSize: 12 } },
  { type: 'image',       label: 'Image',        icon: '🖼️', defaultProps: { width: 80, height: 60, expression: '""' } },
  { type: 'line',        label: 'Line',         icon: '━',  defaultProps: { width: 200, height: 1, lineWidth: 1 } },
  { type: 'rectangle',   label: 'Rectangle',    icon: '▭',  defaultProps: { width: 100, height: 30, lineWidth: 0.5 } },
  { type: 'ellipse',     label: 'Ellipse',      icon: '⬭',  defaultProps: { width: 80, height: 40 } },
  { type: 'frame',       label: 'Frame',        icon: '🔲', defaultProps: { width: 200, height: 60 } },
  { type: 'chart',       label: 'Chart',        icon: '📊', defaultProps: { width: 200, height: 150, chartType: 'bar' } },
  { type: 'table',       label: 'Table',        icon: '📋', defaultProps: { width: 300, height: 100 } },
  { type: 'crosstab',    label: 'Crosstab',     icon: '⊞',  defaultProps: { width: 300, height: 100 } },
  { type: 'subreport',   label: 'Subreport',    icon: '↩',  defaultProps: { width: 200, height: 50 } },
  { type: 'barcode',     label: 'Barcode',      icon: '▐▌', defaultProps: { width: 100, height: 40, barcodeType: 'Code128' } },
  { type: 'break',       label: 'Break',        icon: '⏎',  defaultProps: { width: 1, height: 1 } },
]

export default function ElementPalette() {
  const handleDragStart = (e, element) => {
    e.dataTransfer.setData('application/jasper-element', JSON.stringify(element))
    e.dataTransfer.effectAllowed = 'copy'
  }

  return (
    <div className={styles.palette}>
      {ELEMENTS.map(el => (
        <div
          key={el.type}
          className={styles.paletteItem}
          draggable
          onDragStart={(e) => handleDragStart(e, el)}
          title={`Sürükle: ${el.label}`}
        >
          <span className={styles.paletteIcon}>{el.icon}</span>
          <span className={styles.paletteLabel}>{el.label}</span>
        </div>
      ))}
    </div>
  )
}
