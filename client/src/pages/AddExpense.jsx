import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { expensesAPI } from '../api'
import { CATEGORIES, getTodayString } from '../utils/helpers'
import styles from './AddExpense.module.css'

export default function AddExpense() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = Boolean(id)

  const [form, setForm] = useState({
    amount: '',
    category: '',
    date: getTodayString(),
    note: '',
  })

  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [loadingExpense, setLoadingExpense] = useState(false)

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }))

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }))
    }
  }

  const validate = () => {
    const newErrors = {}

    if (!form.amount || Number(form.amount) <= 0) {
      newErrors.amount = 'Please enter a valid positive amount'
    }

    if (!form.category) {
      newErrors.category = 'Please select a category'
    }

    if (!form.date) {
      newErrors.date = 'Please select a date'
    }

    if (form.date > getTodayString()) {
      newErrors.date = 'Date cannot be in the future'
    }

    return newErrors
  }

  const loadExpense = async () => {
    try {
      setLoadingExpense(true)
      const res = await expensesAPI.getById(id)
      const expense = res.data.data

      setForm({
        amount: expense.amount?.toString() || '',
        category: expense.category || '',
        date: expense.date || getTodayString(),
        note: expense.note || '',
      })
    } catch (error) {
      toast.error('Failed to load expense details')
      navigate('/history')
    } finally {
      setLoadingExpense(false)
    }
  }

  useEffect(() => {
    if (isEditMode) {
      loadExpense()
    }
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    try {
      setLoading(true)

      const payload = {
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
        note: form.note,
      }

      if (isEditMode) {
        await expensesAPI.update(id, payload)
        toast.success('Expense updated successfully!')
      } else {
        await expensesAPI.create(payload)
        toast.success('Expense saved successfully!')
      }

      navigate('/history')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save expense')
    } finally {
      setLoading(false)
    }
  }

  if (loadingExpense) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>Loading...</h1>
          <p className={styles.subtitle}>Please wait while we load the expense.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>
          {isEditMode ? 'Edit Expense' : 'Add Expense'}
        </h1>
        <p className={styles.subtitle}>
          {isEditMode
            ? 'Update your expense details below.'
            : 'Fill the form below and save your expense.'}
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Amount</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              className={styles.input}
              placeholder="Enter amount"
              value={form.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
            />
            {errors.amount && <p className={styles.error}>{errors.amount}</p>}
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Category</label>
            <select
              className={styles.input}
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.emoji} {item.label}
                </option>
              ))}
            </select>
            {errors.category && <p className={styles.error}>{errors.category}</p>}
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Date</label>
            <input
              type="date"
              className={styles.input}
              value={form.date}
              max={getTodayString()}
              onChange={(e) => handleChange('date', e.target.value)}
            />
            {errors.date && <p className={styles.error}>{errors.date}</p>}
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Note (optional)</label>
            <textarea
              className={styles.textarea}
              placeholder="What was this expense for?"
              value={form.note}
              onChange={(e) => handleChange('note', e.target.value)}
              rows="4"
            />
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.secondaryBtn} onClick={() => navigate(-1)}>
              Cancel
            </button>

            <button type="submit" className={styles.primaryBtn} disabled={loading}>
              {loading
                ? (isEditMode ? 'Updating...' : 'Saving...')
                : (isEditMode ? 'Update Expense' : 'Save Expense')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}