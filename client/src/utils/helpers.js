const pad = (value) => String(value).padStart(2, '0')

const formatInputDate = (date) => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const CATEGORIES = [
  { value: 'Food & Dining', label: 'Food & Dining', emoji: '🍔', color: '#16a34a' },
  { value: 'Transport', label: 'Transport', emoji: '🚗', color: '#d97706' },
  { value: 'Bills & Utilities', label: 'Bills & Utilities', emoji: '⚡', color: '#7c3aed' },
  { value: 'Entertainment', label: 'Entertainment', emoji: '🎬', color: '#db2777' },
  { value: 'Shopping', label: 'Shopping', emoji: '🛍️', color: '#0891b2' },
  { value: 'Health', label: 'Health', emoji: '💊', color: '#dc2626' },
  { value: 'Other', label: 'Other', emoji: '📦', color: '#6b7280' },
]

export const getTodayString = () => {
  return formatInputDate(new Date())
}

export const getFirstDayOfMonth = () => {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`
}

export const getLastDayOfMonth = () => {
  const now = new Date()
  return formatInputDate(new Date(now.getFullYear(), now.getMonth() + 1, 0))
}

export const getFirstDayOfLastMonth = () => {
  const now = new Date()
  return formatInputDate(new Date(now.getFullYear(), now.getMonth() - 1, 1))
}

export const getLastDayOfLastMonth = () => {
  const now = new Date()
  return formatInputDate(new Date(now.getFullYear(), now.getMonth(), 0))
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0))
}

export const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString + 'T00:00:00')

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export const getCategoryConfig = (categoryValue) => {
  return (
    CATEGORIES.find((item) => item.value === categoryValue) || {
      value: 'Other',
      label: 'Other',
      emoji: '📦',
      color: '#6b7280',
    }
  )
}