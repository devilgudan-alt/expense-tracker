import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Pencil, Trash2 } from 'lucide-react'
import { expensesAPI } from '../api'
import {
  CATEGORIES,
  formatCurrency,
  formatDate,
  getFirstDayOfLastMonth,
  getFirstDayOfMonth,
  getLastDayOfLastMonth,
  getLastDayOfMonth,
  getTodayString,
} from '../utils/helpers'
import styles from './History.module.css'

export default function History() {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const [filters, setFilters] = useState({
    category: 'All',
    range: 'this-month',
    startDate: getFirstDayOfMonth(),
    endDate: getLastDayOfMonth(),
  })

  const loadExpenses = async () => {
    try {
      setLoading(true)

      const params = {}

      if (filters.category !== 'All') {
        params.category = filters.category
      }

      if (filters.startDate) {
        params.startDate = filters.startDate
      }

      if (filters.endDate) {
        params.endDate = filters.endDate
      }

      const res = await expensesAPI.getAll(params)
      setExpenses(res.data.data)
    } catch (error) {
      toast.error('Failed to load expenses')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadExpenses()
  }, [filters])

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this expense?')
    if (!confirmed) return

    try {
      await expensesAPI.delete(id)
      toast.success('Expense deleted successfully!')
      loadExpenses()
    } catch (error) {
      toast.error('Failed to delete expense')
    }
  }

  const handleEdit = (id) => {
    navigate(`/edit-expense/${id}`)
  }

  const handleRangeChange = (value) => {
    if (value === 'this-month') {
      setFilters((prev) => ({
        ...prev,
        range: value,
        startDate: getFirstDayOfMonth(),
        endDate: getLastDayOfMonth(),
      }))
    } else if (value === 'last-month') {
      setFilters((prev) => ({
        ...prev,
        range: value,
        startDate: getFirstDayOfLastMonth(),
        endDate: getLastDayOfLastMonth(),
      }))
    } else if (value === 'all') {
      setFilters((prev) => ({
        ...prev,
        range: value,
        startDate: '',
        endDate: '',
      }))
    } else if (value === 'custom') {
      setFilters((prev) => ({
        ...prev,
        range: value,
        startDate: prev.startDate || getFirstDayOfMonth(),
        endDate: prev.endDate || getLastDayOfMonth(),
      }))
    }
  }

  const resetFilters = () => {
    setFilters({
      category: 'All',
      range: 'this-month',
      startDate: getFirstDayOfMonth(),
      endDate: getLastDayOfMonth(),
    })
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Expense History</h1>
      <p className={styles.subtitle}>Filter your expenses by category and date range.</p>

      <div className={styles.filterCard}>
        <div className={styles.filterGrid}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Category</label>
            <select
              className={styles.filterInput}
              value={filters.category}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  category: e.target.value,
                }))
              }
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.emoji} {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Date Range</label>
            <select
              className={styles.filterInput}
              value={filters.range}
              onChange={(e) => handleRangeChange(e.target.value)}
            >
              <option value="this-month">This Month</option>
              <option value="last-month">Last Month</option>
              <option value="custom">Custom</option>
              <option value="all">All Time</option>
            </select>
          </div>

          {filters.range === 'custom' && (
            <>
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Start Date</label>
                <input
                  type="date"
                  className={styles.filterInput}
                  value={filters.startDate}
                  max={getTodayString()}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                />
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>End Date</label>
                <input
                  type="date"
                  className={styles.filterInput}
                  value={filters.endDate}
                  min={filters.startDate || undefined}
                  max={getTodayString()}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      endDate: e.target.value,
                    }))
                  }
                />
              </div>
            </>
          )}
        </div>

        <div className={styles.filterActions}>
          <button className={styles.resetBtn} onClick={resetFilters}>
            Reset Filters
          </button>

          <p className={styles.resultText}>
            Showing {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <div className={styles.card}>
        {loading ? (
          <p className={styles.loading}>Loading expenses...</p>
        ) : expenses.length === 0 ? (
          <p className={styles.empty}>No expenses found for the selected filters.</p>
        ) : (
          <div className={styles.list}>
            {expenses.map((expense) => {
              const category = CATEGORIES.find((item) => item.value === expense.category)

              return (
                <div key={expense.id} className={styles.item}>
                  <div className={styles.left}>
                    <div className={styles.emoji}>{category?.emoji || '💸'}</div>

                    <div className={styles.info}>
                      <p className={styles.category}>{expense.category}</p>
                      <p className={styles.note}>{expense.note || 'No note added'}</p>
                      <p className={styles.date}>{formatDate(expense.date)}</p>
                    </div>
                  </div>

                  <div className={styles.right}>
                    <div className={styles.amount}>
                      {formatCurrency(expense.amount)}
                    </div>

                    <div className={styles.actions}>
                      <button
                        className={styles.editBtn}
                        onClick={() => handleEdit(expense.id)}
                        title="Edit expense"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(expense.id)}
                        title="Delete expense"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}