import { openStatus, formatMinutes } from '../../utils/openHours'
import { useNow } from '../../hooks/useNow'
import styles from './OpenBadge.module.css'

// 營業狀態小標籤：「營業中・到 20:00」或「休息中」；沒有營業時間資料就不顯示
// 每分鐘自動更新一次，放著不動也會從「營業中」變成「快打烊」
export default function OpenBadge({ hours }) {
  const now = useNow()
  const status = openStatus(hours, now)
  if (!status) return null

  if (!status.open) {
    return <span className={`${styles.badge} ${styles.closed}`}>休息中</span>
  }

  // 30 分鐘內就要關門：換成提醒的顏色
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const soon = status.closesAt - nowMin <= 30
  return (
    <span className={`${styles.badge} ${soon ? styles.soon : styles.open}`}>
      {soon ? '快打烊' : '營業中'}・到 {formatMinutes(status.closesAt)}
    </span>
  )
}
