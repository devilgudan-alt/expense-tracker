import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Pencil, Trash2, Plus, Check, X } from 'lucide-react'
import { budgetsAPI, expensesAPI } from '../api'
import {
  CATEGORIES,
  formatCurrency,
  getFirstDayOfMonth,
  getLastDayOfMonth,
} from '../utils/helpers'
import styles from './Budgets.module.css'

export default function Budgets() {
  const [budgets, setBudgets] = useState([])
  const [spending, setSpending] = useState({})
  const [loading, setLoading] = useState(true)

  const [editingCategory, setEditingCategory] = useState(null)
  const [editAmount, setEditAmount] = useState('')

  const [showAdd, setShowAdd] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [newAmount, setNewAmount] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)

      const [budgetsRes, expensesRes] = await Promise.all([
        budgetsAPI.getAll(),
        expensesAPI.getAll({
          startDate: getFirstDayOfMonth(),
          endDate: getLastDayOfMonth(),
        }),
      ])

      const budgetsData = budgetsRes.data.data || []
      const expensesData = expensesRes.data.data || []

      setBudgets(budgetsData)

      const spendMap = {}
      expensesData.forEach((expense) => {
        spendMap[expense.category] = (spendMap[expense.category] || 0) + Number(expense.amount)
      })

      setSpending(spendMap)
    } catch (error) {
      toast.error('Failed to load budget data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSaveBudget = async (category, amount) => {
    if (!category) {
      toast.error('Please select a category')
      return
    }

    if (!amount || Number(amount) <= 0) {
      toast.error('Please enter a valid budget amount')
      return
    }

    try {
      await budgetsAPI.save({
        category,
        amount: Number(amount),
      })

      toast.success('Budget saved successfully!')
      setEditingCategory(null)
      setEditAmount('')
      setShowAdd(false)
      setNewCategory('')
      setNewAmount('')
      loadData()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save budget')
    }
  }

  const handleDelete = async (category) => {
    const confirmed = window.confirm(`Delete budget for ${category}?`)
    if (!confirmed) return

    try {
      await budgetsAPI.delete(category)
      toast.success('Budget deleted successfully!')
      loadData()
    } catch (error) {
      toast.error('Failed to delete budget')
    }
  }

  const totalBudget = budgets.reduce((sum, item) => sum + Number(item.amount), 0)
  const totalSpent = budgets.reduce(
    (sum, item) => sum + Number(spending[item.category] || 0),
    0
  )
  const totalRemaining = totalBudget - totalSpent

  const usedBudgetCategories = budgets.map((item) => item.category)
  const availableCategories = CATEGORIES.filter(
    (item) => !usedBudgetCategories.includes(item.value)
  )

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Budgets</h1>
      <p className={styles.subtitle}>
        Set category budgets and compare them with this month’s spending.
      </p>

      <div className={styles.summaryCard}>
        <div className={styles.summaryBlock}>
          <p className={styles.summaryLabel}>TOTAL BUDGET</p>
          <p className={styles.summaryValue}>{formatCurrency(totalBudget)}</p>
        </div>

        <div className={styles.summaryBlock}>
          <p className={styles.summaryLabel}>SPENT THIS MONTH</p>
          <p className={styles.summaryValue}>{formatCurrency(totalSpent)}</p>
        </div>

        <div className={styles.summaryBlock}>
          <p className={styles.summaryLabel}>REMAINING</p>
          <p
            className={`${styles.summaryValue} ${
              totalRemaining < 0 ? styles.negativeText : ''
            }`}
          >
            {formatCurrency(totalRemaining)}
          </p>
        </div>
      </div>

      {loading ? (
        <div className={styles.card}>
          <p className={styles.loading}>Loading budgets...</p>
        </div>
      ) : (
        <>
          {budgets.length === 0 && !showAdd ? (
            <div className={styles.emptyCard}>
              <h2 className={styles.emptyTitle}>No budgets added yet</h2>
              <p className={styles.emptyText}>
                Create your first category budget to start tracking spending limits.
              </p>

              <button className={styles.primaryBtn} onClick={() => setShowAdd(true)}>
                <Plus size={18} />
                <span>Add First Budget</span>
              </button>
            </div>
          ) : (
            <div className={styles.grid}>
              {budgets.map((budget) => {
                const categoryInfo =
                  CATEGORIES.find((item) => item.value === budget.category) ||
                  CATEGORIES[CATEGORIES.length - 1]

                const spent = Number(spending[budget.category] || 0)
                const budgetAmount = Number(budget.amount)
                const percent = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0
                const progressWidth = Math.min(percent, 100)
                const isOver = spent > budgetAmount
                const remaining = budgetAmount - spent

                return (
                  <div
                    key={budget.category}
                    className={`${styles.budgetCard} ${isOver ? styles.overCard : ''}`}
                  >
                    <div className={styles.budgetHeader}>
                      <div className={styles.categoryBox}>
                        <div className={styles.categoryEmoji}>{categoryInfo.emoji}</div>

                        <div>
                          <p className={styles.categoryName}>{budget.category}</p>
                          <p className={styles.categorySub}>
                            {formatCurrency(spent)} of {formatCurrency(budgetAmount)}
                          </p>
                        </div>
                      </div>

                      <div className={styles.actionArea}>
                        {editingCategory === budget.category ? (
                          <div className={styles.editRow}>
                            <input
                              type="number"
                              min="1"
                              className={styles.editInput}
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                            />

                            <button
                              className={styles.iconBtnGreen}
                              onClick={() => handleSaveBudget(budget.category, editAmount)}
                              title="Save"
                            >
                              <Check size={16} />
                            </button>

                            <button
                              className={styles.iconBtnGray}
                              onClick={() => {
                                setEditingCategory(null)
                                setEditAmount('')
                              }}
                              title="Cancel"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className={styles.iconButtons}>
                            <button
                              className={styles.iconBtnBlue}
                              onClick={() => {
                                setEditingCategory(budget.category)
                                setEditAmount(String(budget.amount))
                              }}
                              title="Edit budget"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              className={styles.iconBtnRed}
                              onClick={() => handleDelete(budget.category)}
                              title="Delete budget"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={styles.progressTrack}>
                      <div
                        className={styles.progressFill}
                        style={{
                          width: `${progressWidth}%`,
                          backgroundColor: isOver ? '#dc2626' : categoryInfo.color,
                        }}
                      />
                    </div>

                    <div className={styles.progressMeta}>
                      <span>{Math.round(percent)}% used</span>
                      <span className={isOver ? styles.overText : styles.remainingText}>
                        {isOver
                          ? `${formatCurrency(Math.abs(remaining))} over budget`
                          : `${formatCurrency(remaining)} left`}
                      </span>
                    </div>
                  </div>
                )
              })}

              {showAdd ? (
                <div className={styles.addCard}>
                  <h3 className={styles.addTitle}>Add Budget</h3>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>Category</label>
                    <select
                      className={styles.input}
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                    >
                      <option value="">Select category</option>
                      {availableCategories.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.emoji} {item.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>Budget Amount</label>
                    <input
                      type="number"
                      min="1"
                      className={styles.input}
                      placeholder="Enter budget amount"
                      value={newAmount}
                      onChange={(e) => setNewAmount(e.target.value)}
                    />
                  </div>

                  <div className={styles.addActions}>
                    <button
                      className={styles.secondaryBtn}
                      onClick={() => {
                        setShowAdd(false)
                        setNewCategory('')
                        setNewAmount('')
                      }}
                    >
                      Cancel
                    </button>

                    <button
                      className={styles.primaryBtn}
                      onClick={() => handleSaveBudget(newCategory, newAmount)}
                    >
                      Save Budget
                    </button>
                  </div>
                </div>
              ) : (
                availableCategories.length > 0 && (
                  <button className={styles.addNewCard} onClick={() => setShowAdd(true)}>
                    <Plus size={24} />
                    <span>Add Category Budget</span>
                  </button>
                )
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}