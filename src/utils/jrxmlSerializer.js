/**
 * JRXML Serializer & Parser
 * Zustand store state'ini JRXML XML'e dönüştürür ve
 * mevcut JRXML dosyalarını store state objesine parse eder.
 * JasperReports 6.x formatına uygundur.
 */

// ══════════════════════════════════════════════════════════════════════════
// SERIALIZE — Store → JRXML
// ══════════════════════════════════════════════════════════════════════════

export function serializeToJrxml(state) {
  const {
    reportName, pageWidth, pageHeight,
    marginTop, marginBottom, marginLeft, marginRight,
    fields, parameters, variables, bands
  } = state

  const lines = []

  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`)
  lines.push(`<jasperReport xmlns="http://jasperreports.sourceforge.net/jasperreports"`)
  lines.push(`  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"`)
  lines.push(`  xsi:schemaLocation="http://jasperreports.sourceforge.net/jasperreports`)
  lines.push(`    http://jasperreports.sourceforge.net/xsd/jasperreport.xsd"`)
  lines.push(`  name="${escapeXml(reportName)}"`)
  lines.push(`  pageWidth="${pageWidth}"`)
  lines.push(`  pageHeight="${pageHeight}"`)
  lines.push(`  columnWidth="${pageWidth - marginLeft - marginRight}"`)
  lines.push(`  leftMargin="${marginLeft}"`)
  lines.push(`  rightMargin="${marginRight}"`)
  lines.push(`  topMargin="${marginTop}"`)
  lines.push(`  bottomMargin="${marginBottom}">`)

  // Parameters
  parameters.forEach(p => {
    lines.push(`  <parameter name="${escapeXml(p.name)}" class="${p.type || 'java.lang.String'}">`)
    if (p.defaultValueExpression) {
      lines.push(`    <defaultValueExpression><![CDATA[${p.defaultValueExpression}]]></defaultValueExpression>`)
    }
    lines.push(`  </parameter>`)
  })

  lines.push(`  <queryString><![CDATA[]]></queryString>`)

  // Fields
  fields.forEach(f => {
    lines.push(`  <field name="${escapeXml(f.name)}" class="${f.type || 'java.lang.String'}">`)
    if (f.description) {
      lines.push(`    <fieldDescription><![CDATA[${f.description}]]></fieldDescription>`)
    }
    lines.push(`  </field>`)
  })

  // Variables
  variables.forEach(v => {
    lines.push(`  <variable name="${escapeXml(v.name)}" class="${v.type || 'java.lang.Double'}"`)
    lines.push(`    calculation="${v.calculation || 'Sum'}"`)
    lines.push(`    resetType="${v.resetType || 'Report'}">`)
    if (v.expression) {
      lines.push(`    <variableExpression><![CDATA[${v.expression}]]></variableExpression>`)
    }
    lines.push(`  </variable>`)
  })

  // Bands
  const bandTagMap = {
    title: 'title', pageHeader: 'pageHeader', columnHeader: 'columnHeader',
    detail: 'detail', columnFooter: 'columnFooter', pageFooter: 'pageFooter',
    summary: 'summary', background: 'background', noData: 'noData',
  }

  bands.forEach(band => {
    if (!band.elements || band.elements.length === 0) return
    const tag = bandTagMap[band.type] || band.type
    lines.push(`  <${tag}>`)
    lines.push(`    <band height="${band.height}">`)
    band.elements.forEach(el => lines.push(...serializeElement(el)))
    lines.push(`    </band>`)
    lines.push(`  </${tag}>`)
  })

  lines.push(`</jasperReport>`)
  return lines.join('\n')
}

function serializeElement(el) {
  const lines = []
  const x = Math.round(el.x || 0)
  const y = Math.round(el.y || 0)
  const w = Math.round(el.width || 100)
  const h = Math.round(el.height || 20)
  const foreColor = el.foreColor ? ` forecolor="${el.foreColor}"` : ''
  const backColor = el.backColor ? ` backcolor="${el.backColor}"` : ''
  const reportEl = `        <reportElement x="${x}" y="${y}" width="${w}" height="${h}"${foreColor}${backColor}/>`

  switch (el.type) {
    case 'staticText':
      lines.push(`      <staticText>`)
      lines.push(reportEl)
      lines.push(`        ${serializeTextElement(el)}`)
      lines.push(`        <text><![CDATA[${el.text || ''}]]></text>`)
      lines.push(`      </staticText>`)
      break

    case 'textField':
      lines.push(`      <textField${el.stretchWithOverflow ? ' isStretchWithOverflow="true"' : ''}${el.blankWhenNull ? ' isBlankWhenNull="true"' : ''}>`)
      lines.push(reportEl)
      lines.push(`        ${serializeTextElement(el)}`)
      if (el.printWhenExpression) {
        lines.push(`        <printWhenExpression><![CDATA[${el.printWhenExpression}]]></printWhenExpression>`)
      }
      lines.push(`        <textFieldExpression><![CDATA[${el.expression || '""'}]]></textFieldExpression>`)
      lines.push(`      </textField>`)
      break

    case 'line':
      lines.push(`      <line>`)
      lines.push(reportEl)
      lines.push(`        <graphicElement>`)
      lines.push(`          <pen lineWidth="${el.lineWidth || 1.0}" lineStyle="${el.lineStyle || 'Solid'}"/>`)
      lines.push(`        </graphicElement>`)
      lines.push(`      </line>`)
      break

    case 'rectangle':
      lines.push(`      <rectangle radius="${el.radius || 0}">`)
      lines.push(reportEl)
      lines.push(`        <graphicElement><pen lineWidth="${el.lineWidth || 0.5}"/></graphicElement>`)
      lines.push(`      </rectangle>`)
      break

    case 'ellipse':
      lines.push(`      <ellipse>`)
      lines.push(reportEl)
      lines.push(`        <graphicElement><pen lineWidth="${el.lineWidth || 0.5}"/></graphicElement>`)
      lines.push(`      </ellipse>`)
      break

    case 'image':
      lines.push(`      <image scaleImage="${el.scaleImage || 'RetainShape'}">`)
      lines.push(reportEl)
      lines.push(`        <imageExpression><![CDATA[${el.expression || '""'}]]></imageExpression>`)
      lines.push(`      </image>`)
      break

    case 'subreport':
      lines.push(`      <subreport>`)
      lines.push(reportEl)
      lines.push(`        <subreportExpression><![CDATA[${el.expression || '""'}]]></subreportExpression>`)
      lines.push(`      </subreport>`)
      break

    case 'break':
      lines.push(`      <break type="${el.breakType || 'Page'}">`)
      lines.push(reportEl)
      lines.push(`      </break>`)
      break

    default:
      lines.push(`      <!-- Unsupported element type: ${el.type} -->`)
  }

  return lines
}

function serializeTextElement(el) {
  const bold      = el.bold      ? ' isBold="true"'      : ''
  const italic    = el.italic    ? ' isItalic="true"'    : ''
  const underline = el.underline ? ' isUnderline="true"' : ''
  const align  = el.hAlign ? ` textAlignment="${el.hAlign}"` : ''
  const vAlign = el.vAlign ? ` verticalAlignment="${el.vAlign}"` : ''
  const fontSize = el.fontSize || 12
  const fontName = el.fontName || 'Arial'

  return `<textElement${align}${vAlign}><font fontName="${fontName}" size="${fontSize}"${bold}${italic}${underline}/></textElement>`
}

// ══════════════════════════════════════════════════════════════════════════
// PARSE — JRXML → Store state
// ══════════════════════════════════════════════════════════════════════════

export function parseJrxml(xmlString) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlString, 'application/xml')

  // Parse hatası kontrolü
  const parseError = doc.querySelector('parsererror')
  if (parseError) throw new Error('Geçersiz JRXML: ' + parseError.textContent)

  const root = doc.documentElement

  const state = {
    reportName: root.getAttribute('name') || 'Rapor',
    pageWidth:  parseInt(root.getAttribute('pageWidth'))   || 595,
    pageHeight: parseInt(root.getAttribute('pageHeight'))  || 842,
    marginTop:    parseInt(root.getAttribute('topMargin'))    || 30,
    marginBottom: parseInt(root.getAttribute('bottomMargin')) || 30,
    marginLeft:   parseInt(root.getAttribute('leftMargin'))   || 20,
    marginRight:  parseInt(root.getAttribute('rightMargin'))  || 20,
    fields: [], parameters: [], variables: [], bands: [],
  }

  // ── Fields ────────────────────────────────────────────────────────────
  doc.querySelectorAll('field').forEach(f => {
    state.fields.push({
      id: crypto.randomUUID(),
      name: f.getAttribute('name'),
      type: f.getAttribute('class') || 'java.lang.String',
      description: f.querySelector('fieldDescription')?.textContent?.trim() || '',
    })
  })

  // ── Parameters (built-in'leri atla) ──────────────────────────────────
  const BUILTIN_PARAMS = new Set([
    'REPORT_PARAMETERS_MAP', 'JASPER_REPORT', 'REPORT_CONNECTION',
    'REPORT_MAX_COUNT', 'REPORT_DATA_SOURCE', 'REPORT_SCRIPTLET',
    'REPORT_LOCALE', 'REPORT_RESOURCE_BUNDLE', 'REPORT_VIRTUALIZER',
    'REPORT_CLASS_LOADER', 'IS_IGNORE_PAGINATION', 'REPORT_FORMAT_FACTORY',
    'REPORT_CONTEXT', 'REPORT_TEMPLATES', 'SORT_FIELDS', 'FILTER'
  ])
  doc.querySelectorAll('parameter').forEach(p => {
    const name = p.getAttribute('name')
    if (BUILTIN_PARAMS.has(name)) return
    state.parameters.push({
      id: crypto.randomUUID(),
      name,
      type: p.getAttribute('class') || 'java.lang.String',
      defaultValueExpression: p.querySelector('defaultValueExpression')?.textContent?.trim() || '',
    })
  })

  // ── Variables (built-in'leri atla) ───────────────────────────────────
  const BUILTIN_VARS = new Set([
    'PAGE_NUMBER', 'COLUMN_NUMBER', 'REPORT_COUNT', 'PAGE_COUNT', 'COLUMN_COUNT'
  ])
  doc.querySelectorAll('variable').forEach(v => {
    const name = v.getAttribute('name')
    if (BUILTIN_VARS.has(name)) return
    state.variables.push({
      id: crypto.randomUUID(),
      name,
      type: v.getAttribute('class') || 'java.lang.Double',
      calculation: v.getAttribute('calculation') || 'Sum',
      resetType: v.getAttribute('resetType') || 'Report',
      expression: v.querySelector('variableExpression')?.textContent?.trim() || '',
    })
  })

  // ── Bands ─────────────────────────────────────────────────────────────
  const BAND_TYPES = [
    { tag: 'title',        id: 'title',        label: 'Title' },
    { tag: 'pageHeader',   id: 'pageHeader',   label: 'Page Header' },
    { tag: 'columnHeader', id: 'columnHeader', label: 'Column Header' },
    { tag: 'detail',       id: 'detail',       label: 'Detail' },
    { tag: 'columnFooter', id: 'columnFooter', label: 'Column Footer' },
    { tag: 'pageFooter',   id: 'pageFooter',   label: 'Page Footer' },
    { tag: 'summary',      id: 'summary',      label: 'Summary' },
    { tag: 'background',   id: 'background',   label: 'Background' },
    { tag: 'noData',       id: 'noData',       label: 'No Data' },
  ]

  BAND_TYPES.forEach(({ tag, id, label }) => {
    const bandEl = doc.querySelector(tag + ' > band')
    const height = bandEl ? (parseInt(bandEl.getAttribute('height')) || 25) : 25

    // Band'ın içindeki elementleri parse et
    const elements = bandEl ? parseElements(bandEl) : []

    // Boş bandları da ekle (her zaman tüm bandlar görünsün)
    state.bands.push({ id, type: id, label, height, elements })
  })

  return state
}

// ── Element parsing ─────────────────────────────────────────────────────

function parseElements(bandEl) {
  const elements = []

  // staticText
  bandEl.querySelectorAll(':scope > staticText').forEach(el => {
    const re = el.querySelector('reportElement')
    if (!re) return
    const textEl = el.querySelector('textElement')
    const fontEl = textEl?.querySelector('font')
    elements.push({
      id: crypto.randomUUID(),
      type: 'staticText',
      x: parseInt(re.getAttribute('x')) || 0,
      y: parseInt(re.getAttribute('y')) || 0,
      width:  parseInt(re.getAttribute('width'))  || 100,
      height: parseInt(re.getAttribute('height')) || 20,
      text: el.querySelector('text')?.textContent?.trim() || '',
      ...parseTextProps(textEl, fontEl, re),
    })
  })

  // textField
  bandEl.querySelectorAll(':scope > textField').forEach(el => {
    const re = el.querySelector('reportElement')
    if (!re) return
    const textEl = el.querySelector('textElement')
    const fontEl = textEl?.querySelector('font')
    elements.push({
      id: crypto.randomUUID(),
      type: 'textField',
      x: parseInt(re.getAttribute('x')) || 0,
      y: parseInt(re.getAttribute('y')) || 0,
      width:  parseInt(re.getAttribute('width'))  || 100,
      height: parseInt(re.getAttribute('height')) || 20,
      expression: el.querySelector('textFieldExpression')?.textContent?.trim() || '""',
      stretchWithOverflow: el.getAttribute('isStretchWithOverflow') === 'true',
      blankWhenNull: el.getAttribute('isBlankWhenNull') === 'true',
      printWhenExpression: el.querySelector('printWhenExpression')?.textContent?.trim() || '',
      ...parseTextProps(textEl, fontEl, re),
    })
  })

  // line
  bandEl.querySelectorAll(':scope > line').forEach(el => {
    const re = el.querySelector('reportElement')
    if (!re) return
    const pen = el.querySelector('pen')
    elements.push({
      id: crypto.randomUUID(),
      type: 'line',
      x: parseInt(re.getAttribute('x')) || 0,
      y: parseInt(re.getAttribute('y')) || 0,
      width:  parseInt(re.getAttribute('width'))  || 100,
      height: parseInt(re.getAttribute('height')) || 1,
      lineWidth: parseFloat(pen?.getAttribute('lineWidth') || '1'),
      lineStyle: pen?.getAttribute('lineStyle') || 'Solid',
      foreColor: re.getAttribute('forecolor') || '#000000',
    })
  })

  // rectangle
  bandEl.querySelectorAll(':scope > rectangle').forEach(el => {
    const re = el.querySelector('reportElement')
    if (!re) return
    const pen = el.querySelector('pen')
    elements.push({
      id: crypto.randomUUID(),
      type: 'rectangle',
      x: parseInt(re.getAttribute('x')) || 0,
      y: parseInt(re.getAttribute('y')) || 0,
      width:  parseInt(re.getAttribute('width'))  || 100,
      height: parseInt(re.getAttribute('height')) || 30,
      radius: parseInt(el.getAttribute('radius')) || 0,
      lineWidth: parseFloat(pen?.getAttribute('lineWidth') || '0.5'),
      foreColor: re.getAttribute('forecolor') || '#000000',
      backColor: re.getAttribute('backcolor') || 'transparent',
    })
  })

  // ellipse
  bandEl.querySelectorAll(':scope > ellipse').forEach(el => {
    const re = el.querySelector('reportElement')
    if (!re) return
    const pen = el.querySelector('pen')
    elements.push({
      id: crypto.randomUUID(),
      type: 'ellipse',
      x: parseInt(re.getAttribute('x')) || 0,
      y: parseInt(re.getAttribute('y')) || 0,
      width:  parseInt(re.getAttribute('width'))  || 80,
      height: parseInt(re.getAttribute('height')) || 40,
      lineWidth: parseFloat(pen?.getAttribute('lineWidth') || '0.5'),
      foreColor: re.getAttribute('forecolor') || '#000000',
    })
  })

  // image
  bandEl.querySelectorAll(':scope > image').forEach(el => {
    const re = el.querySelector('reportElement')
    if (!re) return
    elements.push({
      id: crypto.randomUUID(),
      type: 'image',
      x: parseInt(re.getAttribute('x')) || 0,
      y: parseInt(re.getAttribute('y')) || 0,
      width:  parseInt(re.getAttribute('width'))  || 80,
      height: parseInt(re.getAttribute('height')) || 60,
      expression: el.querySelector('imageExpression')?.textContent?.trim() || '""',
      scaleImage: el.getAttribute('scaleImage') || 'RetainShape',
    })
  })

  // subreport
  bandEl.querySelectorAll(':scope > subreport').forEach(el => {
    const re = el.querySelector('reportElement')
    if (!re) return
    elements.push({
      id: crypto.randomUUID(),
      type: 'subreport',
      x: parseInt(re.getAttribute('x')) || 0,
      y: parseInt(re.getAttribute('y')) || 0,
      width:  parseInt(re.getAttribute('width'))  || 200,
      height: parseInt(re.getAttribute('height')) || 50,
      expression: el.querySelector('subreportExpression')?.textContent?.trim() || '""',
    })
  })

  // break
  bandEl.querySelectorAll(':scope > break').forEach(el => {
    const re = el.querySelector('reportElement')
    if (!re) return
    elements.push({
      id: crypto.randomUUID(),
      type: 'break',
      x: parseInt(re.getAttribute('x')) || 0,
      y: parseInt(re.getAttribute('y')) || 0,
      width:  parseInt(re.getAttribute('width'))  || 1,
      height: parseInt(re.getAttribute('height')) || 1,
      breakType: el.getAttribute('type') || 'Page',
    })
  })

  return elements
}

function parseTextProps(textEl, fontEl, reportEl) {
  return {
    hAlign:    textEl?.getAttribute('textAlignment') || 'Left',
    vAlign:    textEl?.getAttribute('verticalAlignment') || 'Middle',
    fontSize:  parseInt(fontEl?.getAttribute('size') || '12'),
    fontName:  fontEl?.getAttribute('fontName') || 'Arial',
    bold:      fontEl?.getAttribute('isBold') === 'true',
    italic:    fontEl?.getAttribute('isItalic') === 'true',
    underline: fontEl?.getAttribute('isUnderline') === 'true',
    foreColor: reportEl?.getAttribute('forecolor') || null,
    backColor: reportEl?.getAttribute('backcolor') || null,
  }
}

// ── Yardımcı ─────────────────────────────────────────────────────────────

function escapeXml(str) {
  if (!str) return ''
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
}
