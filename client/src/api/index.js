import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export const expensesAPI = {
  getAll: (params = {}) => api.get('/expenses', { params }),
  getById: (id) => api.get(`/expenses/${id}`),
  getSummary: () => api.get('/expenses/summary/monthly'),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
}

export const budgetsAPI = {
  getAll: () => api.get('/budgets'),
  save: (data) => api.post('/budgets', data),
  delete: (category) => api.delete(`/budgets/${encodeURIComponent(category)}`),
}

export default api