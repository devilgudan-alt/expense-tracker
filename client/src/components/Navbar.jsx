import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, History, PiggyBank, Plus } from 'lucide-react'
import styles from './Navbar.module.css'

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/history', label: 'History', icon: History },
  { path: '/budgets', label: 'Budgets', icon: PiggyBank },
]

export default function Navbar() {
  const location = useLocation()

  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <div className={styles.logoIcon}>₹</div>
          <span className={styles.logoText}>ExpenseTracker</span>
        </Link>

        <div className={styles.links}>
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`${styles.link} ${location.pathname === path ? styles.active : ''}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          ))}
        </div>

        <Link to="/add-expense" className={styles.addBtn}>
          <Plus size={18} />
          <span>Add Expense</span>
        </Link>
      </div>
    </nav>
  )
}