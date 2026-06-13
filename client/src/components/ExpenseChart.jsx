import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCurrency, getCategoryConfig } from '../utils/helpers'
import styles from './ExpenseChart.module.css'

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const item = payload[0].payload

    return (
      <div className={styles.tooltip}>
        <p className={styles.tooltipTitle}>{item.category}</p>
        <p className={styles.tooltipValue}>{formatCurrency(item.total)}</p>
      </div>
    )
  }

  return null
}

export default function ExpenseChart({ data = [] }) {
  if (!data.length) {
    return <p className={styles.empty}>No chart data yet. Add more expenses.</p>
  }

  const chartData = data.map((item) => ({
    ...item,
    color: getCategoryConfig(item.category).color,
  }))

  return (
    <div className={styles.wrapper}>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="total"
            nameKey="category"
            cx="50%"
            cy="50%"
            outerRadius={100}
            innerRadius={55}
            paddingAngle={4}
          >
            {chartData.map((entry) => (
              <Cell key={entry.category} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <div className={styles.legend}>
        {chartData.map((item) => (
          <div key={item.category} className={styles.legendItem}>
            <div
              className={styles.dot}
              style={{ backgroundColor: item.color }}
            />
            <span className={styles.legendName}>
              {getCategoryConfig(item.category).emoji} {item.category}
            </span>
            <span className={styles.legendValue}>{formatCurrency(item.total)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}