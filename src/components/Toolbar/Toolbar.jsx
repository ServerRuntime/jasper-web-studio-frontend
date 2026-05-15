import React, { useState } from 'react'
import { reportApi } from '../../api/reportApi'
import { useReportStore } from '../../store/useReportStore'
import { serializeToJrxml, parseJrxml } from '../../utils/jrxmlSerializer'
import DBConnectionModal from '../DBConnection/DBConnectionModal'
import styles from './Toolbar.module.css'

export default function Toolbar() {
  const store = useReportStore()
  const { reportId, reportName, isDirty } = store
  const [showDbModal, setShowDbModal] = useState(false)

  const handleNew = () => {
    if (isDirty && !confirm('Kaydedilmemiş değişiklikler var. Devam edilsin mi?')) return
    store.resetStore()
  }

  const handleOpen = async () => {
    // Rapor listesinden seç — ileride modal açılacak
    const name = prompt('Rapor adı (henüz modal yok, geçici):')
    if (!name) return
  }

  const handleUploadJrxml = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const parsed = parseJrxml(ev.target.result)
      // Store'u parse edilen JRXML ile doldur
      store.resetStore()
      store.setReportName(parsed.reportName)
      store.setPageSettings({
        pageWidth: parsed.pageWidth,
        pageHeight: parsed.pageHeight,
        marginTop: parsed.marginTop,
        marginBottom: parsed.marginBottom,
        marginLeft: parsed.marginLeft,
        marginRight: parsed.marginRight,
      })
      parsed.fields.forEach(f => store.addField(f))
      parsed.parameters.forEach(p => store.addParameter(p))
      parsed.variables.forEach(v => store.addVariable(v))
      // Bandları ve elementleri yükle
      if (parsed.bands && parsed.bands.length > 0) {
        parsed.bands.forEach(band => {
          store.setBandHeight(band.id, band.height)
          band.elements.forEach(el => store.addElement(band.id, el))
        })
      }
      store.setDirty(false)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleSave = async () => {
    const jrxml = serializeToJrxml(store)
    try {
      if (reportId) {
        await reportApi.update(reportId, { name: reportName, jrxmlContent: jrxml })
      } else {
        const res = await reportApi.create({ name: reportName, jrxmlContent: jrxml })
        store.setReportMeta(res.data.id, res.data.name)
      }
      store.setDirty(false)
      alert('Kaydedildi.')
    } catch (err) {
      alert('Kayıt hatası: ' + err.message)
    }
  }

  const handleCompile = async () => {
    if (!reportId) {
      alert('Önce kaydedin.')
      return
    }
    try {
      const res = await reportApi.compile(reportId)
      if (res.data.success) {
        alert('Compile başarılı!')
      } else {
        alert('Compile hatası:\n' + res.data.message)
      }
    } catch (err) {
      alert('Compile hatası: ' + err.message)
    }
  }

  const handlePreview = async () => {
    if (!reportId) {
      alert('Önce kaydedin ve compile edin.')
      return
    }
    try {
      const res = await reportApi.previewPdf(reportId)
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      window.open(url, '_blank')
    } catch (err) {
      alert('Preview hatası: ' + err.message)
    }
  }

  const handleDownloadJrxml = async () => {
    const jrxml = serializeToJrxml(store)
    const blob = new Blob([jrxml], { type: 'application/xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${reportName}.jrxml`
    a.click()
  }

  return (
    <div className={styles.toolbar}>
      <span className={styles.title}>
        📊 JasperWeb Studio
      </span>

      <div className={styles.sep} />

      <button className={styles.btn} onClick={handleNew} title="Yeni Rapor">
        📄 Yeni
      </button>

      <label className={`${styles.btn}`} title="JRXML Yükle">
        📁 JRXML Aç
        <input type="file" accept=".jrxml" style={{ display: 'none' }} onChange={handleUploadJrxml} />
      </label>

      <button className={styles.btn} onClick={handleSave} title="Kaydet">
        💾 Kaydet {isDirty && <span className={styles.dirty}>●</span>}
      </button>

      <button className={styles.btn} onClick={handleDownloadJrxml} title="JRXML İndir">
        ⬇ JRXML
      </button>

      <div className={styles.sep} />

      <button className={`${styles.btn} ${styles.primary}`} onClick={handleCompile}>
        🔨 Compile
      </button>

      <button className={`${styles.btn} ${styles.success}`} onClick={handlePreview}>
        ▶ Preview (PDF)
      </button>

      <div className={styles.sep} />

      <button className={styles.btn} title="DB Bağlantıları" onClick={() => setShowDbModal(true)}>
        🗄️ DB Bağlantı
      </button>

      {showDbModal && <DBConnectionModal onClose={() => setShowDbModal(false)} />}

      <div className={styles.sep} />

      <span className={styles.reportName}>
        {reportName} {isDirty ? '(değiştirildi)' : ''}
      </span>
    </div>
  )
}
