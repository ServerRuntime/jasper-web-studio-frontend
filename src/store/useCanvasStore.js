import { create } from 'zustand'

/**
 * Canvas görsel ayarları — zoom, grid, ruler, clipboard
 */
export const useCanvasStore = create((set, get) => ({

  zoom: 1,           // 0.25 - 3.0
  showGrid: true,
  gridSize: 10,      // px (snap birimi)
  snapToGrid: true,
  showRuler: true,

  // Çoklu seçim
  selectedIds: [],   // [{ bandId, elementId }]

  // Clipboard
  clipboard: [],     // kopyalanan element listesi

  // ── Actions ─────────────────────────────────────────────────────────────

  setZoom: (zoom) => set({ zoom: Math.min(3, Math.max(0.25, zoom)) }),
  zoomIn:  () => set(s => ({ zoom: Math.min(3,    +(s.zoom + 0.1).toFixed(2)) })),
  zoomOut: () => set(s => ({ zoom: Math.max(0.25, +(s.zoom - 0.1).toFixed(2)) })),
  resetZoom: () => set({ zoom: 1 }),

  toggleGrid:   () => set(s => ({ showGrid: !s.showGrid })),
  toggleSnap:   () => set(s => ({ snapToGrid: !s.snapToGrid })),
  toggleRuler:  () => set(s => ({ showRuler: !s.showRuler })),
  setGridSize:  (size) => set({ gridSize: size }),

  // Snap hesaplama
  snap: (value) => {
    const { snapToGrid, gridSize } = get()
    if (!snapToGrid) return value
    return Math.round(value / gridSize) * gridSize
  },

  // Çoklu seçim
  setSelectedIds: (ids) => set({ selectedIds: ids }),

  addToSelection: (bandId, elementId) => set(s => ({
    selectedIds: [...s.selectedIds.filter(
      x => !(x.bandId === bandId && x.elementId === elementId)
    ), { bandId, elementId }]
  })),

  clearSelection: () => set({ selectedIds: [] }),

  isSelected: (bandId, elementId) => {
    return get().selectedIds.some(x => x.bandId === bandId && x.elementId === elementId)
  },

  // Clipboard
  setClipboard: (items) => set({ clipboard: items }),
  getClipboard: () => get().clipboard,
}))
