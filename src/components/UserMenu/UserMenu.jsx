import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { logout } from '../../firebase'
import LoginButton from '../LoginButton/LoginButton'
import styles from './UserMenu.module.css'

// 導覽列右上角：未登入顯示登入按鈕；登入後顯示大頭貼，點開有選單
export default function UserMenu() {
  const user = useSelector((state) => state.user.current)
  const ready = useSelector((state) => state.user.ready)
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  // 點選單外面就關掉
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  if (!ready) return <span className={styles.placeholder} aria-hidden="true" />
  if (!user) return <LoginButton variant="nav" />

  return (
    <div className={styles.wrap} ref={menuRef}>
      <button
        type="button"
        className={styles.avatarBtn}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {user.photo ? (
          <img src={user.photo} alt="" className={styles.avatar} referrerPolicy="no-referrer" />
        ) : (
          <span className={styles.avatar}>{user.name?.[0] ?? '我'}</span>
        )}
        <span className={styles.name}>{user.name}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            className={styles.menu}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            <p className={styles.email}>{user.email}</p>
            <Link to="/me" role="menuitem" className={styles.item} onClick={() => setOpen(false)}>
              我的 Foodprint
            </Link>
            <button
              type="button"
              role="menuitem"
              className={styles.item}
              onClick={() => {
                setOpen(false)
                logout()
              }}
            >
              登出
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
