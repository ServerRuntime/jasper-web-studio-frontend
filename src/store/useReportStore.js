import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

/**
 * Merkezi rapor state yönetimi.
 * Canvas'taki tüm bandlar, elementler, fields/params/variables burada tutulur.
 * JRXML serializer bu store'u okuyarak XML üretir.
 */
export const useReportStore = create(immer((set, get) => ({

  // ── Kayıtlı rapor meta bilgisi ──────────────────────────────────────────
  reportId: null,
  reportName: 'Yeni Rapor',
  isDirty: false,        // kaydedilmemiş değişiklik var mı

  // ── Sayfa ayarları ──────────────────────────────────────────────────────
  pageWidth: 595,        // A4 portrait pt
  pageHeight: 842,
  marginTop: 30,
  marginBottom: 30,
  marginLeft: 20,
  marginRight: 20,
  orientation: 'portrait',

  // ── Bandlar ─────────────────────────────────────────────────────────────
  bands: [
    { id: 'title',         type: 'title',         label: 'Title',         height: 50,  elements: [] },
    { id: 'pageHeader',    type: 'pageHeader',    label: 'Page Header',   height: 30,  elements: [] },
    { id: 'columnHeader',  type: 'columnHeader',  label: 'Column Header', height: 25,  elements: [] },
    { id: 'detail',        type: 'detail',        label: 'Detail',        height: 25,  elements: [] },
    { id: 'columnFooter',  type: 'columnFooter',  label: 'Column Footer', height: 25,  elements: [] },
    { id: 'pageFooter',    type: 'pageFooter',    label: 'Page Footer',   height: 30,  elements: [] },
    { id: 'summary',       type: 'summary',       label: 'Summary',       height: 40,  elements: [] },
  ],

  // ── Fields / Parameters / Variables ────────────────────────────────────
  fields: [],
  // Örnek: { id: uuid, name: 'customer_name', type: 'java.lang.String', description: '' }

  parameters: [],
  // Örnek: { id: uuid, name: 'startDate', type: 'java.util.Date', defaultValueExpression: 'new Date()', description: '' }

  variables: [],
  // Örnek: { id: uuid, name: 'totalAmount', type: 'java.lang.Double',
  //          calculation: 'Sum', expression: '$F{amount}',
  //          resetType: 'Report', incrementerFactoryClassName: '' }

  // ── Seçili element ──────────────────────────────────────────────────────
  selectedElementId: null,
  selectedBandId: null,

  // ── Undo/Redo stack ─────────────────────────────────────────────────────
  history: [],
  historyIndex: -1,

  // ════════════════════════════════════════════════════════════════════════
  // ACTIONS
  // ════════════════════════════════════════════════════════════════════════

  setReportMeta: (id, name) => set(state => {
    state.reportId = id
    state.reportName = name
  }),

  setReportName: (name) => set(state => {
    state.reportName = name
    state.isDirty = true
  }),

  setPageSettings: (settings) => set(state => {
    Object.assign(state, settings)
    state.isDirty = true
  }),

  // ── Band işlemleri ──────────────────────────────────────────────────────

  setBandHeight: (bandId, height) => set(state => {
    const band = state.bands.find(b => b.id === bandId)
    if (band) { band.height = Math.max(10, height); state.isDirty = true }
  }),

  // ── Element işlemleri ───────────────────────────────────────────────────

  addElement: (bandId, element) => set(state => {
    const band = state.bands.find(b => b.id === bandId)
    if (band) {
      band.elements.push({ ...element, id: crypto.randomUUID() })
      state.isDirty = true
    }
  }),

  updateElement: (bandId, elementId, props) => set(state => {
    const band = state.bands.find(b => b.id === bandId)
    if (band) {
      const el = band.elements.find(e => e.id === elementId)
      if (el) { Object.assign(el, props); state.isDirty = true }
    }
  }),

  removeElement: (bandId, elementId) => set(state => {
    const band = state.bands.find(b => b.id === bandId)
    if (band) {
      band.elements = band.elements.filter(e => e.id !== elementId)
      state.isDirty = true
    }
  }),

  selectElement: (bandId, elementId) => set(state => {
    state.selectedBandId = bandId
    state.selectedElementId = elementId
  }),

  clearSelection: () => set(state => {
    state.selectedBandId = null
    state.selectedElementId = null
  }),

  // ── Fields ──────────────────────────────────────────────────────────────

  addField: (field) => set(state => {
    state.fields.push({ ...field, id: crypto.randomUUID() })
    state.isDirty = true
  }),

  updateField: (id, props) => set(state => {
    const f = state.fields.find(f => f.id === id)
    if (f) { Object.assign(f, props); state.isDirty = true }
  }),

  removeField: (id) => set(state => {
    state.fields = state.fields.filter(f => f.id !== id)
    state.isDirty = true
  }),

  setFields: (fields) => set(state => {
    state.fields = fields
    state.isDirty = true
  }),

  // ── Parameters ──────────────────────────────────────────────────────────

  addParameter: (param) => set(state => {
    state.parameters.push({ ...param, id: crypto.randomUUID() })
    state.isDirty = true
  }),

  updateParameter: (id, props) => set(state => {
    const p = state.parameters.find(p => p.id === id)
    if (p) { Object.assign(p, props); state.isDirty = true }
  }),

  removeParameter: (id) => set(state => {
    state.parameters = state.parameters.filter(p => p.id !== id)
    state.isDirty = true
  }),

  // ── Variables ───────────────────────────────────────────────────────────

  addVariable: (variable) => set(state => {
    state.variables.push({ ...variable, id: crypto.randomUUID() })
    state.isDirty = true
  }),

  updateVariable: (id, props) => set(state => {
    const v = state.variables.find(v => v.id === id)
    if (v) { Object.assign(v, props); state.isDirty = true }
  }),

  removeVariable: (id) => set(state => {
    state.variables = state.variables.filter(v => v.id !== id)
    state.isDirty = true
  }),

  // ── Store'u sıfırla (yeni rapor) ────────────────────────────────────────
  resetStore: () => set(state => {
    state.reportId = null
    state.reportName = 'Yeni Rapor'
    state.isDirty = false
    state.bands = [
      { id: 'title',        type: 'title',        label: 'Title',         height: 50,  elements: [] },
      { id: 'pageHeader',   type: 'pageHeader',   label: 'Page Header',   height: 30,  elements: [] },
      { id: 'columnHeader', type: 'columnHeader', label: 'Column Header', height: 25,  elements: [] },
      { id: 'detail',       type: 'detail',       label: 'Detail',        height: 25,  elements: [] },
      { id: 'columnFooter', type: 'columnFooter', label: 'Column Footer', height: 25,  elements: [] },
      { id: 'pageFooter',   type: 'pageFooter',   label: 'Page Footer',   height: 30,  elements: [] },
      { id: 'summary',      type: 'summary',      label: 'Summary',       height: 40,  elements: [] },
    ]
    state.fields = []
    state.parameters = []
    state.variables = []
    state.selectedElementId = null
    state.selectedBandId = null
  }),

  setDirty: (val) => set(state => { state.isDirty = val }),
})))
