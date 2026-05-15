import React, { useState, useEffect } from 'react'
import { connectionApi } from '../../api/reportApi'
import styles from './DBConnectionModal.module.css'

const EMPTY_FORM = {
  name: '', dbType: 'POSTGRESQL',
  host: 'localhost', port: 5432,
  databaseName: '', username: '', password: '',
  additionalParams: '',
}

const DEFAULT_PORTS = { POSTGRESQL: 5432, MYSQL: 3306, MSSQL: 1433, ORACLE: 1521 }

export default function DBConnectionModal({ onClose }) {
  const [connections, setConnections] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [testResult, setTestResult] = useState(null)  // null | 'ok' | 'fail'
  const [testMsg, setTestMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState('list') // 'list' | 'form'

  useEffect(() => { loadConnections() }, [])

  const loadConnections = async () => {
    try {
      const res = await connectionApi.getAll()
      setConnections(res.data)
    } catch {
      setConnections([])
    }
  }

  const handleDbTypeChange = (dbType) => {
    setForm(f => ({ ...f, dbType, port: DEFAULT_PORTS[dbType] || f.port }))
  }

  const handleNew = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setTestResult(null)
    setView('form')
  }

  const handleEdit = (conn) => {
    setForm({ ...conn })
    setEditingId(conn.id)
    setTestResult(null)
    setView('form')
  }

  const handleDelete = async (id) => {
    if (!confirm('Bu bağlantıyı silmek istediğinizden emin misiniz?')) return
    await connectionApi.delete(id)
    await loadConnections()
  }

  const handleSave = async () => {
    if (!form.name || !form.host || !form.databaseName || !form.username) {
      alert('Zorunlu alanları doldurun: Ad, Host, Veritabanı, Kullanıcı adı')
      return
    }
    setLoading(true)
    try {
      if (editingId) {
        await connectionApi.update(editingId, form)
      } else {
        await connectionApi.create(form)
      }
      await loadConnections()
      setView('list')
    } catch (err) {
      alert('Kayıt hatası: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleTest = async () => {
    setLoading(true)
    setTestResult(null)
    try {
      let res
      if (editingId) {
        res = await connectionApi.test(editingId)
      } else {
        res = await connectionApi.testNew(form)
      }
      setTestResult(res.data.success ? 'ok' : 'fail')
      setTestMsg(res.data.message)
    } catch {
      setTestResult('fail')
      setTestMsg('Bağlantı isteği başarısız.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.header}>
          <span className={styles.title}>🗄️ DB Bağlantı Yöneticisi</span>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* List view */}
        {view === 'list' && (
          <div className={styles.body}>
            <div className={styles.listToolbar}>
              <span className={styles.listTitle}>Kayıtlı Bağlantılar</span>
              <button className={styles.btnPrimary} onClick={handleNew}>+ Yeni Bağlantı</button>
            </div>

            {connections.length === 0 ? (
              <div className={styles.empty}>
                <div className={styles.emptyIcon}>🔌</div>
                <div>Henüz bağlantı yok</div>
                <div className={styles.emptyHint}>Yeni Bağlantı butonuyla ekleyebilirsiniz.</div>
              </div>
            ) : (
              <div className={styles.connList}>
                {connections.map(conn => (
                  <div key={conn.id} className={styles.connItem}>
                    <div className={styles.connIcon}>{dbIcon(conn.dbType)}</div>
                    <div className={styles.connInfo}>
                      <div className={styles.connName}>{conn.name}</div>
                      <div className={styles.connMeta}>
                        {conn.dbType} · {conn.host}:{conn.port} / {conn.databaseName}
                        · <span className={styles.connUser}>👤 {conn.username}</span>
                      </div>
                    </div>
                    <div className={styles.connActions}>
                      <button className={styles.btnIcon} onClick={() => handleEdit(conn)} title="Düzenle">✏️</button>
                      <button className={styles.btnIcon} onClick={() => handleDelete(conn.id)} title="Sil">🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Form view */}
        {view === 'form' && (
          <div className={styles.body}>
            <div className={styles.listToolbar}>
              <button className={styles.btnBack} onClick={() => setView('list')}>← Geri</button>
              <span className={styles.listTitle}>{editingId ? 'Bağlantıyı Düzenle' : 'Yeni Bağlantı'}</span>
            </div>

            <div className={styles.form}>
              <div className={styles.formRow}>
                <label>Bağlantı Adı *</label>
                <input value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder='ör: Üretim DB' />
              </div>

              <div className={styles.formRow}>
                <label>Veritabanı Tipi</label>
                <select value={form.dbType} onChange={e => handleDbTypeChange(e.target.value)}>
                  <option value="POSTGRESQL">PostgreSQL</option>
                  <option value="MYSQL">MySQL</option>
                  <option value="MSSQL">Microsoft SQL Server</option>
                  <option value="ORACLE">Oracle</option>
                </select>
              </div>

              <div className={styles.formRowGroup}>
                <div className={styles.formRow} style={{ flex: 3 }}>
                  <label>Host *</label>
                  <input value={form.host}
                    onChange={e => setForm(f => ({ ...f, host: e.target.value }))}
                    placeholder='localhost' />
                </div>
                <div className={styles.formRow} style={{ flex: 1 }}>
                  <label>Port</label>
                  <input type="number" value={form.port}
                    onChange={e => setForm(f => ({ ...f, port: parseInt(e.target.value) || 5432 }))} />
                </div>
              </div>

              <div className={styles.formRow}>
                <label>Veritabanı Adı *</label>
                <input value={form.databaseName}
                  onChange={e => setForm(f => ({ ...f, databaseName: e.target.value }))}
                  placeholder='ör: mydb' />
              </div>

              <div className={styles.formRowGroup}>
                <div className={styles.formRow} style={{ flex: 1 }}>
                  <label>Kullanıcı Adı *</label>
                  <input value={form.username}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    placeholder='postgres' />
                </div>
                <div className={styles.formRow} style={{ flex: 1 }}>
                  <label>Şifre</label>
                  <input type="password" value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    placeholder='••••••••' />
                </div>
              </div>

              <div className={styles.formRow}>
                <label>Ek Parametreler</label>
                <input value={form.additionalParams}
                  onChange={e => setForm(f => ({ ...f, additionalParams: e.target.value }))}
                  placeholder='ör: sslmode=require (opsiyonel)' />
              </div>

              {/* JDBC URL önizleme */}
              <div className={styles.jdbcPreview}>
                <span className={styles.jdbcLabel}>JDBC URL:</span>
                <code>{buildJdbcPreview(form)}</code>
              </div>

              {/* Test sonucu */}
              {testResult && (
                <div className={`${styles.testResult} ${testResult === 'ok' ? styles.testOk : styles.testFail}`}>
                  {testResult === 'ok' ? '✅' : '❌'} {testMsg}
                </div>
              )}
            </div>

            {/* Form footer */}
            <div className={styles.formFooter}>
              <button className={styles.btnTest} onClick={handleTest} disabled={loading}>
                {loading ? '⏳ Test ediliyor...' : '🔌 Bağlantıyı Test Et'}
              </button>
              <div style={{ flex: 1 }} />
              <button className={styles.btnCancel} onClick={() => setView('list')}>İptal</button>
              <button className={styles.btnPrimary} onClick={handleSave} disabled={loading}>
                {loading ? '⏳' : editingId ? '💾 Güncelle' : '💾 Kaydet'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function dbIcon(type) {
  return { POSTGRESQL: '🐘', MYSQL: '🐬', MSSQL: '🪟', ORACLE: '🏢' }[type] || '🗄️'
}

function buildJdbcPreview(form) {
  switch (form.dbType) {
    case 'POSTGRESQL': return `jdbc:postgresql://${form.host || 'host'}:${form.port}/${form.databaseName || 'db'}${form.additionalParams ? '?' + form.additionalParams : ''}`
    case 'MYSQL':      return `jdbc:mysql://${form.host || 'host'}:${form.port}/${form.databaseName || 'db'}`
    case 'MSSQL':      return `jdbc:sqlserver://${form.host || 'host'}:${form.port};databaseName=${form.databaseName || 'db'}`
    case 'ORACLE':     return `jdbc:oracle:thin:@${form.host || 'host'}:${form.port}:${form.databaseName || 'sid'}`
    default:           return ''
  }
}
