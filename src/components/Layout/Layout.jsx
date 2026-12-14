import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import NavBar from '../NavBar/NavBar'
import BottomTab from '../BottomTab/BottomTab'
import OfflineBanner from '../OfflineBanner/OfflineBanner'
import useAuthListener from '../../hooks/useAuthListener'
import styles from './Layout.module.css'

// 每一頁共用的外框：上方導覽列 + 內容 + 頁尾 + 手機底部 tab
export default function Layout() {
  const location = useLocation()
  const outlet = useOutlet() // 目前網址對應的頁面
  useAuthListener() // 開始監聽 Firebase 登入狀態

  return (
    <div className={styles.app}>
      <NavBar />
      <OfflineBanner />

      <main className={styles.main}>
        {/* 換頁動畫：舊頁面往上淡出，新頁面從下面淡入 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className={styles.footer}>
        <p className={styles.footerNote}>店家資訊以實際營業狀況為準</p>
      </footer>

      <BottomTab />
    </div>
  )
}
