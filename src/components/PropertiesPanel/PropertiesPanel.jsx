import React from 'react'
import { useReportStore } from '../../store/useReportStore'
import styles from './PropertiesPanel.module.css'

const FONT_SIZES = [6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48]
const ALIGNMENTS = ['Left', 'Center', 'Right', 'Justified']
const V_ALIGNMENTS = ['Top', 'Middle', 'Bottom']

export default function PropertiesPanel() {
  const {
    selectedElementId, selectedBandId,
    bands, updateElement, removeElement,
  } = useReportStore()

  const selectedBand = bands.find(b => b.id === selectedBandId)
  const selectedEl = selectedBand?.elements.find(e => e.id === selectedElementId)

  const update = (props) => {
    if (!selectedBandId || !selectedElementId) return
    updateElement(selectedBandId, selectedElementId, props)
  }

  if (!selectedEl) {
    return (
      <div className={styles.panel}>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>☝️</div>
          <div className={styles.emptyText}>Bir element seçin</div>
          <div className={styles.emptyHint}>Canvas üzerinde bir elementin üstüne tıklayın.</div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.headerTitle}>⚙️ Özellikler</span>
        <span className={styles.headerType}>{selectedEl.type}</span>
      </div>

      <div className={styles.sections}>

        {/* Expression / Text */}
        {(selectedEl.type === 'textField') && (
          <Section title="📝 Expression">
            <PropRow label="Expression">
              <input
                className={styles.exprInput}
                value={selectedEl.expression || ''}
                onChange={e => update({ expression: e.target.value })}
                placeholder='$F{fieldName}'
              />
            </PropRow>
          </Section>
        )}

        {selectedEl.type === 'staticText' && (
          <Section title="📝 Metin">
            <PropRow label="Text">
              <textarea
                className={styles.textArea}
                value={selectedEl.text || ''}
                onChange={e => update({ text: e.target.value })}
                rows={2}
              />
            </PropRow>
          </Section>
        )}

        {/* Position & Size */}
        <Section title="📐 Konum & Boyut">
          <div className={styles.grid2}>
            <PropRow label="X">
              <input type="number" value={selectedEl.x || 0}
                onChange={e => update({ x: parseInt(e.target.value) || 0 })} />
            </PropRow>
            <PropRow label="Y">
              <input type="number" value={selectedEl.y || 0}
                onChange={e => update({ y: parseInt(e.target.value) || 0 })} />
            </PropRow>
            <PropRow label="Genişlik">
              <input type="number" value={selectedEl.width || 100}
                onChange={e => update({ width: parseInt(e.target.value) || 10 })} />
            </PropRow>
            <PropRow label="Yükseklik">
              <input type="number" value={selectedEl.height || 20}
                onChange={e => update({ height: parseInt(e.target.value) || 5 })} />
            </PropRow>
          </div>
        </Section>

        {/* Font & Style (text elements) */}
        {(selectedEl.type === 'staticText' || selectedEl.type === 'textField') && (
          <Section title="🎨 Yazı Stili">
            <PropRow label="Font Boyutu">
              <select value={selectedEl.fontSize || 12}
                onChange={e => update({ fontSize: parseInt(e.target.value) })}>
                {FONT_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </PropRow>
            <PropRow label="Hizalama">
              <select value={selectedEl.hAlign || 'Left'}
                onChange={e => update({ hAlign: e.target.value })}>
                {ALIGNMENTS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </PropRow>
            <PropRow label="V. Hizalama">
              <select value={selectedEl.vAlign || 'Middle'}
                onChange={e => update({ vAlign: e.target.value })}>
                {V_ALIGNMENTS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </PropRow>
            <PropRow label="Yazı Rengi">
              <input type="color"
                value={selectedEl.foreColor || '#000000'}
                onChange={e => update({ foreColor: e.target.value })} />
            </PropRow>
            <div className={styles.toggleRow}>
              <label className={styles.toggle}>
                <input type="checkbox" checked={!!selectedEl.bold}
                  onChange={e => update({ bold: e.target.checked })} />
                <span>Kalın</span>
              </label>
              <label className={styles.toggle}>
                <input type="checkbox" checked={!!selectedEl.italic}
                  onChange={e => update({ italic: e.target.checked })} />
                <span>İtalik</span>
              </label>
              <label className={styles.toggle}>
                <input type="checkbox" checked={!!selectedEl.underline}
                  onChange={e => update({ underline: e.target.checked })} />
                <span>Altı çizili</span>
              </label>
            </div>
          </Section>
        )}

        {/* Line properties */}
        {selectedEl.type === 'line' && (
          <Section title="✏️ Çizgi">
            <PropRow label="Kalınlık">
              <input type="number" step="0.5" min="0.5"
                value={selectedEl.lineWidth || 1}
                onChange={e => update({ lineWidth: parseFloat(e.target.value) || 1 })} />
            </PropRow>
            <PropRow label="Renk">
              <input type="color"
                value={selectedEl.foreColor || '#000000'}
                onChange={e => update({ foreColor: e.target.value })} />
            </PropRow>
          </Section>
        )}

        {/* Print When Expression */}
        <Section title="⚡ Davranış">
          <PropRow label="Print When">
            <input
              value={selectedEl.printWhenExpression || ''}
              onChange={e => update({ printWhenExpression: e.target.value })}
              placeholder='Boşsa her zaman yazdırır'
            />
          </PropRow>
          {selectedEl.type === 'textField' && (
            <PropRow label="Blank If Null">
              <label className={styles.toggle}>
                <input type="checkbox" checked={!!selectedEl.blankWhenNull}
                  onChange={e => update({ blankWhenNull: e.target.checked })} />
                <span>Aktif</span>
              </label>
            </PropRow>
          )}
        </Section>

        {/* Delete */}
        <div style={{ padding: '8px' }}>
          <button className={styles.deleteBtn}
            onClick={() => removeElement(selectedBandId, selectedElementId)}>
            🗑️ Elementi Sil
          </button>
        </div>

      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionTitle}>{title}</div>
      {children}
    </div>
  )
}

function PropRow({ label, children }) {
  return (
    <div className={styles.propRow}>
      <span className={styles.propLabel}>{label}</span>
      <div className={styles.propControl}>{children}</div>
    </div>
  )
}
