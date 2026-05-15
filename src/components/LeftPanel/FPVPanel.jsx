import React, { useState } from 'react'
import { useReportStore } from '../../store/useReportStore'
import styles from './LeftPanel.module.css'

const JAVA_TYPES = [
  'java.lang.String', 'java.lang.Integer', 'java.lang.Long',
  'java.lang.Double', 'java.lang.Float', 'java.lang.Boolean',
  'java.util.Date', 'java.math.BigDecimal', 'java.lang.Object',
]

const CALCULATIONS = ['Nothing', 'Count', 'Sum', 'Average', 'Lowest', 'Highest',
  'StandardDeviation', 'Variance', 'First', 'CountDistinct']

const RESET_TYPES = ['None', 'Report', 'Page', 'Column', 'Group']

export default function FPVPanel() {
  const { fields, parameters, variables,
    addField, removeField,
    addParameter, removeParameter,
    addVariable, removeVariable } = useReportStore()

  const [section, setSection] = useState('fields') // fields | parameters | variables
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({})

  const handleAdd = () => {
    setAdding(true)
    setForm({})
  }

  const handleSave = () => {
    if (!form.name) return
    if (section === 'fields') {
      addField({ name: form.name, type: form.type || 'java.lang.String', description: form.description || '' })
    } else if (section === 'parameters') {
      addParameter({ name: form.name, type: form.type || 'java.lang.String', defaultValueExpression: form.defaultValueExpression || '' })
    } else if (section === 'variables') {
      addVariable({
        name: form.name, type: form.type || 'java.lang.Double',
        calculation: form.calculation || 'Sum', resetType: form.resetType || 'Report',
        expression: form.expression || '',
      })
    }
    setAdding(false)
    setForm({})
  }

  const handleDragStart = (e, item, itemType) => {
    let expression = ''
    if (itemType === 'field') expression = `$F{${item.name}}`
    else if (itemType === 'parameter') expression = `$P{${item.name}}`
    else if (itemType === 'variable') expression = `$V{${item.name}}`

    e.dataTransfer.setData('application/jasper-element', JSON.stringify({
      type: 'textField',
      label: item.name,
      defaultProps: {
        width: 100, height: 20,
        expression,
        fontSize: 12,
      }
    }))
    e.dataTransfer.effectAllowed = 'copy'
  }

  const items = section === 'fields' ? fields
    : section === 'parameters' ? parameters
    : variables

  const dotClass = section === 'fields' ? styles.dotField
    : section === 'parameters' ? styles.dotParam : styles.dotVar

  return (
    <div className={styles.fpv}>
      {/* Section tabs */}
      <div className={styles.fpvTabs}>
        <button className={`${styles.fpvTab} ${section === 'fields' ? styles.fpvActive : ''}`}
          onClick={() => setSection('fields')}>🔵 Fields</button>
        <button className={`${styles.fpvTab} ${section === 'parameters' ? styles.fpvActive : ''}`}
          onClick={() => setSection('parameters')}>🟡 Params</button>
        <button className={`${styles.fpvTab} ${section === 'variables' ? styles.fpvActive : ''}`}
          onClick={() => setSection('variables')}>🟢 Vars</button>
      </div>

      {/* List */}
      <div className={styles.fpvList}>
        {items.map(item => (
          <div key={item.id} className={styles.fpvItem}
            draggable onDragStart={(e) => handleDragStart(e, item, section.slice(0, -1))}>
            <span className={`${styles.fpvDot} ${dotClass}`} />
            <span className={styles.fpvName}>{item.name}</span>
            <span className={styles.fpvType}>{(item.type || '').split('.').pop()}</span>
            <button className={styles.fpvDelete} onClick={() => {
              if (section === 'fields') removeField(item.id)
              else if (section === 'parameters') removeParameter(item.id)
              else removeVariable(item.id)
            }}>✕</button>
          </div>
        ))}
      </div>

      {/* Add form */}
      {adding ? (
        <div className={styles.fpvForm}>
          <input
            placeholder="İsim *"
            value={form.name || ''}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />
          <select value={form.type || ''} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            <option value="">Tip seç...</option>
            {JAVA_TYPES.map(t => <option key={t} value={t}>{t.split('.').pop()}</option>)}
          </select>

          {section === 'parameters' && (
            <input
              placeholder="Default expression"
              value={form.defaultValueExpression || ''}
              onChange={e => setForm(f => ({ ...f, defaultValueExpression: e.target.value }))}
            />
          )}

          {section === 'variables' && (
            <>
              <select value={form.calculation || 'Sum'} onChange={e => setForm(f => ({ ...f, calculation: e.target.value }))}>
                {CALCULATIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={form.resetType || 'Report'} onChange={e => setForm(f => ({ ...f, resetType: e.target.value }))}>
                {RESET_TYPES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <input
                placeholder="Expression (ör: $F{amount})"
                value={form.expression || ''}
                onChange={e => setForm(f => ({ ...f, expression: e.target.value }))}
              />
            </>
          )}

          <div className={styles.fpvFormBtns}>
            <button className={styles.fpvSave} onClick={handleSave}>Ekle</button>
            <button className={styles.fpvCancel} onClick={() => setAdding(false)}>İptal</button>
          </div>
        </div>
      ) : (
        <button className={styles.fpvAddBtn} onClick={handleAdd}>
          + {section === 'fields' ? 'Field' : section === 'parameters' ? 'Parameter' : 'Variable'} Ekle
        </button>
      )}
    </div>
  )
}
