import { Wallet, Trophy, Tag } from 'lucide-react'
import { formatCurrency, getCategoryConfig } from '../utils/helpers'
import styles from './SummaryCards.module.css'

export default function SummaryCards({ summary, loading }) {
  const topCategory = summary?.byCategory?.[0]
  const highestExpense = summary?.highestExpense

  if (loading) {
    return (
      <div className={styles.grid}>
        <div className={styles.card}>Loading summary...</div>
        <div className={styles.card}>Loading summary...</div>
        <div className={styles.card}>Loading summary...</div>
      </div>
    )
  }

  return (
    <div className={styles.grid}>
      <div className={styles.card}>
        <div className={styles.top}>
          <div className={`${styles.iconBox} ${styles.blue}`}>
            <Wallet size={18} />
          </div>
          <span className={styles.label}>Total This Month</span>
        </div>
        <p className={styles.value}>{formatCurrency(summary?.totalThisMonth || 0)}</p>
        <p className={styles.sub}>Total spent in current month</p>
      </div>

      <div className={styles.card}>
        <div className={styles.top}>
          <div className={`${styles.iconBox} ${styles.red}`}>
            <Trophy size={18} />
          </div>
          <span className={styles.label}>Highest Expense</span>
        </div>
        <p className={styles.value}>
          {highestExpense ? formatCurrency(highestExpense.amount) : formatCurrency(0)}
        </p>
        <p className={styles.sub}>
          {highestExpense ? highestExpense.category : 'No expenses yet'}
        </p>
      </div>

      <div className={styles.card}>
        <div className={styles.top}>
          <div className={`${styles.iconBox} ${styles.green}`}>
            <Tag size={18} />
          </div>
          <span className={styles.label}>Top Category</span>
        </div>
        <p className={styles.value}>
          {topCategory ? `${getCategoryConfig(topCategory.category).emoji} ${topCategory.category}` : 'No data'}
        </p>
        <p className={styles.sub}>
          {topCategory ? formatCurrency(topCategory.total) : 'Add more expenses'}
        </p>
      </div>
    </div>
  )
}