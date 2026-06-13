import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { expensesAPI } from '../api'
import { formatCurrency, getCategoryConfig } from '../utils/helpers'
import SummaryCards from '../components/SummaryCards'
import ExpenseChart from '../components/ExpenseChart'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadSummary = async () => {
    try {
      setLoading(true)
      const res = await expensesAPI.getSummary()
      setSummary(res.data.data)
    } catch (error) {
      toast.error('Failed to load dashboard summary')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSummary()
  }, [])

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Dashboard</h1>
      <p className={styles.subtitle}>Track your spending and monthly breakdown.</p>

      <SummaryCards summary={summary} loading={loading} />

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Spending by Category</h2>
            <span className={styles.badge}>This Month</span>
          </div>

          {loading ? (
            <p className={styles.loading}>Loading chart...</p>
          ) : (
            <ExpenseChart data={summary?.byCategory || []} />
          )}
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Category Totals</h2>
          </div>

          {loading ? (
            <p className={styles.loading}>Loading totals...</p>
          ) : !summary?.byCategory?.length ? (
            <p className={styles.empty}>No expenses added yet.</p>
          ) : (
            <div className={styles.categoryList}>
              {summary.byCategory.map((item) => {
                const category = getCategoryConfig(item.category)

                return (
                  <div key={item.category} className={styles.categoryItem}>
                    <div className={styles.categoryLeft}>
                      <div
                        className={styles.categoryEmoji}
                        style={{ color: category.color }}
                      >
                        {category.emoji}
                      </div>

                      <div>
                        <p className={styles.categoryName}>{item.category}</p>
                        <p className={styles.categoryCount}>
                          {item.count} expense{item.count > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>

                    <div className={styles.categoryAmount}>
                      {formatCurrency(item.total)}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}