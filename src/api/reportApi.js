import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const reportApi = {
  getAll: () => api.get('/reports'),
  getById: (id) => api.get(`/reports/${id}`),
  create: (data) => api.post('/reports', data),
  update: (id, data) => api.put(`/reports/${id}`, data),
  delete: (id) => api.delete(`/reports/${id}`),

  upload: (file, name) => {
    const form = new FormData()
    form.append('file', file)
    form.append('name', name)
    return api.post('/reports/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  downloadJrxml: (id) =>
    api.get(`/reports/${id}/download/jrxml`, { responseType: 'blob' }),

  compile: (id) => api.post(`/reports/${id}/compile`),

  previewPdf: (id, params = {}) =>
    api.post(`/reports/${id}/preview/pdf`, params, { responseType: 'blob' }),

  previewHtml: (id, params = {}) =>
    api.post(`/reports/${id}/preview/html`, params),
}

export const connectionApi = {
  getAll: () => api.get('/connections'),
  create: (data) => api.post('/connections', data),
  update: (id, data) => api.put(`/connections/${id}`, data),
  delete: (id) => api.delete(`/connections/${id}`),
  test: (id) => api.post(`/connections/${id}/test`),
  testNew: (data) => api.post('/connections/test', data),
}
