import { NavLink, Link } from 'react-router-dom'
import { navItems } from '../../data/navItems'
import UserMenu from '../UserMenu/UserMenu'
import styles from './NavBar.module.css'

// 上方導覽列：桌機顯示全部連結；手機只顯示 logo 和登入（連結改用底部 tab）
export default function NavBar() {
  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>
          北教大美食地圖
        </Link>

        <nav className={styles.links} aria-label="主要導覽">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.active}` : styles.link
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <UserMenu />
      </div>
    </header>
  )
}
