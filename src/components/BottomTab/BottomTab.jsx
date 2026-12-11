import { NavLink } from 'react-router-dom'
import { navItems } from '../../data/navItems'
import Icon from '../Icon/Icon'
import styles from './BottomTab.module.css'

// 手機底部 tab：像 App 一樣固定在畫面最下方，單手拇指就能切換
export default function BottomTab() {
  return (
    <nav className={styles.tab} aria-label="手機導覽">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            isActive ? `${styles.item} ${styles.active}` : styles.item
          }
        >
          <Icon name={item.icon} size={22} />
          <span className={styles.label}>{item.short}</span>
        </NavLink>
      ))}
    </nav>
  )
}
