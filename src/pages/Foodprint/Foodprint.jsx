import { useSelector } from 'react-redux'
import LoginButton from '../../components/LoginButton/LoginButton'
import styles from './Foodprint.module.css'

const sections = [
  { title: '我的收藏', text: '在美食地圖按愛心收藏的店家' },
  { title: '打卡紀錄', text: '吃過的店家與日期' },
  { title: '地圖解鎖進度', text: '四個區域各解鎖了幾家' },
  { title: '我的評論與揪團', text: '寫過的評論、發起與加入的揪團' },
]

export default function Foodprint() {
  const user = useSelector((state) => state.user.current)
  const ready = useSelector((state) => state.user.ready)

  // Firebase 還在確認登入狀態
  if (!ready) {
    return <p className={styles.note}>確認登入狀態中…</p>
  }

  // 未登入：說明這頁有什麼，再請使用者登入
  if (!user) {
    return (
      <div className={styles.gate}>
        <h1>Foodprint 美食足跡</h1>
        <p>登入後，收藏、打卡、評論和揪團都會記在這裡，換手機也看得到。</p>
        <LoginButton variant="primary" />
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.profile}>
        {user.photo && (
          <img src={user.photo} alt="" className={styles.avatar} referrerPolicy="no-referrer" />
        )}
        <div>
          <h1>{user.name} 的 Foodprint</h1>
          <p className={styles.note}>{user.email}</p>
        </div>
      </header>

      <div className={styles.grid}>
        {sections.map((s) => (
          <section key={s.title} className={styles.card}>
            <h2>{s.title}</h2>
            <p className={styles.note}>{s.text}（接上資料庫後顯示）</p>
          </section>
        ))}
      </div>
    </div>
  )
}
