import { useState } from 'react'
import { useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { shops, areaNames } from '../../data/shops'
import { googleMapsUrl } from '../../utils/mapHelpers'
import { useComments } from '../../hooks/useGroups'
import styles from './GroupCard.module.css'

const shopById = Object.fromEntries(shops.map((s) => [s.id, s]))
const weekdays = ['日', '一', '二', '三', '四', '五', '六']

// 集合時間顯示成「今天 12:30」「明天 18:00」「12/18（四）12:00」
function formatMeetAt(date) {
  const time = date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false })
  const today = new Date()
  const days = Math.round(
    (new Date(date).setHours(0, 0, 0, 0) - new Date(today).setHours(0, 0, 0, 0)) / 86400000,
  )
  if (days === 0) return `今天 ${time}`
  if (days === 1) return `明天 ${time}`
  return `${date.getMonth() + 1}/${date.getDate()}（${weekdays[date.getDay()]}）${time}`
}

// 還有多久集合：「還有 45 分鐘」「還有 3 小時」「已經集合囉」
function countdown(date) {
  const minutes = Math.round((date - new Date()) / 60000)
  if (minutes <= 0) return '已經集合囉'
  if (minutes < 60) return `還有 ${minutes} 分鐘`
  if (minutes < 24 * 60) return `還有 ${Math.floor(minutes / 60)} 小時`
  return `還有 ${Math.floor(minutes / 60 / 24)} 天`
}

// 一張揪團卡片
export default function GroupCard({ group, onToggleJoin, onCancel, busy }) {
  const user = useSelector((state) => state.user.current)
  const [showComments, setShowComments] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false) // 取消前再確認一次（預防誤按）

  const shop = shopById[group.shopId]
  const isHost = user?.uid === group.hostUid
  const joined = user ? group.memberUids.includes(user.uid) : false
  const full = group.memberUids.length >= group.maxPeople
  const started = group.meetAt <= new Date()

  return (
    <motion.li
      layout // Framer Motion：有揪團新增或消失時，其他卡片會滑到新位置
      className={`${styles.card} ${joined ? styles.joined : ''}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <div className={styles.top}>
        <span className={`${styles.badge} ${started ? styles.now : ''}`}>{countdown(group.meetAt)}</span>
        <span className={styles.time}>{formatMeetAt(group.meetAt)}</span>
      </div>

      <h3 className={styles.shop}>
        {shop ? (
          <a href={googleMapsUrl(shop)} target="_blank" rel="noreferrer">
            {shop.name}
          </a>
        ) : (
          '已移除的店家'
        )}
      </h3>
      {shop && <p className={styles.meta}>{areaNames[shop.area]}・{shop.type}</p>}
      {group.note && <p className={styles.note}>「{group.note}」</p>}

      {/* 成員：大頭貼排一排，後面寫幾個人 */}
      <div className={styles.members}>
        <div className={styles.avatars}>
          {group.members.map((m) =>
            m.photo ? (
              <img key={m.uid} src={m.photo} alt={m.name} title={m.name} referrerPolicy="no-referrer" />
            ) : (
              <span key={m.uid} title={m.name}>
                {m.name.slice(0, 1)}
              </span>
            ),
          )}
        </div>
        <span className={styles.count}>
          {group.memberUids.length} / {group.maxPeople} 人・{group.hostName} 發起
        </span>
      </div>

      <div className={styles.actions}>
        {user && !isHost && (
          <button
            type="button"
            className={joined ? styles.secondary : styles.primary}
            onClick={() => onToggleJoin(group.id)}
            disabled={busy || (!joined && full)}
          >
            {joined ? '退出' : full ? '人滿了' : '我要加入'}
          </button>
        )}
        {isHost &&
          (confirmCancel ? (
            <>
              <span className={styles.confirm}>確定要取消這個揪團？</span>
              <button type="button" className={styles.danger} onClick={() => onCancel(group.id)} disabled={busy}>
                確定取消
              </button>
              <button type="button" className={styles.secondary} onClick={() => setConfirmCancel(false)}>
                不要
              </button>
            </>
          ) : (
            <button type="button" className={styles.secondary} onClick={() => setConfirmCancel(true)}>
              取消揪團
            </button>
          ))}
        <button
          type="button"
          className={styles.link}
          aria-expanded={showComments}
          onClick={() => setShowComments((v) => !v)}
        >
          💬 {showComments ? '收起留言' : '留言討論'}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showComments && (
          <motion.div
            key="comments"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={styles.commentsWrap}
          >
            <Comments groupId={group.id} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
}

// 留言區
function Comments({ groupId }) {
  const user = useSelector((state) => state.user.current)
  const { comments, isLoading, isError, add, remove } = useComments(groupId)
  const [text, setText] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    add.mutate(value, { onSuccess: () => setText('') })
  }

  return (
    <div className={styles.comments}>
      {isLoading && <p className={styles.hint}>讀取留言中…</p>}
      {isError && <p className={styles.hint}>留言讀取失敗</p>}
      {!isLoading && !isError && comments.length === 0 && <p className={styles.hint}>還沒有留言</p>}
      <ul className={styles.commentList}>
        {comments.map((c) => (
          <li key={c.id}>
            <b>{c.name}</b>：{c.text}
            {user?.uid === c.uid && (
              <button
                type="button"
                className={styles.remove}
                aria-label="刪除這則留言"
                onClick={() => remove.mutate(c.id)}
              >
                ✕
              </button>
            )}
          </li>
        ))}
      </ul>
      {user ? (
        <form className={styles.commentForm} onSubmit={handleSubmit}>
          <input
            value={text}
            maxLength={200}
            onChange={(e) => setText(e.target.value)}
            placeholder="說點什麼，例如：我會晚 5 分鐘到"
            aria-label="留言內容"
          />
          <button type="submit" className={styles.primary} disabled={add.isPending || !text.trim()}>
            送出
          </button>
        </form>
      ) : (
        <p className={styles.hint}>登入後可以留言</p>
      )}
      {(add.isError || remove.isError) && <p className={styles.error}>留言失敗，請稍後再試</p>}
    </div>
  )
}
