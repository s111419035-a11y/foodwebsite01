import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import LoginButton from '../../components/LoginButton/LoginButton'
import { shops, areaNames } from '../../data/shops'
import { googleMapsUrl } from '../../utils/mapHelpers'
import { useCheckins, useFavorites, useToggleFavorite } from '../../hooks/useFoodprint'
import { useMyReviews } from '../../hooks/useReviews'
import { Stars } from '../../components/Reviews/Reviews'
import styles from './Foodprint.module.css'

// 用店家 id 找店家資料
const shopById = Object.fromEntries(shops.map((s) => [s.id, s]))

// 日期顯示成「12/13 19:30」
function formatDate(date) {
  return date.toLocaleString('zh-TW', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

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
        <Progress />
        <Favorites />
        <Checkins />
        <MyReviews />
      </div>
    </div>
  )
}

// 地圖解鎖進度：每一區打卡過幾家 / 總共幾家
function Progress() {
  const { checkins, isLoading, isError } = useCheckins()
  const visited = new Set(checkins.map((c) => c.shopId)) // Set 會自動去掉重複的店

  return (
    <section className={styles.card}>
      <h2>地圖解鎖進度</h2>
      {isLoading && <p className={styles.note}>讀取中…</p>}
      {isError && <p className={styles.note}>讀取失敗，請重新整理再試一次</p>}
      {!isLoading && !isError && (
        <ul className={styles.progressList}>
          {Object.entries(areaNames).map(([areaId, name]) => {
            const areaShops = shops.filter((s) => s.area === areaId)
            const done = areaShops.filter((s) => visited.has(s.id)).length
            const percent = Math.round((done / areaShops.length) * 100)
            return (
              <li key={areaId}>
                <div className={styles.progressLabel}>
                  <span>{name}</span>
                  <span className={styles.note}>
                    {done} / {areaShops.length} 家
                  </span>
                </div>
                <div className={styles.bar} aria-hidden="true">
                  {/* 進度條從 0 長到目前的百分比 */}
                  <motion.div
                    className={styles.barFill}
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

// 我的收藏
function Favorites() {
  const { favorites, isLoading, isError } = useFavorites()
  const toggleFavorite = useToggleFavorite()
  const list = favorites.map((id) => shopById[id]).filter(Boolean)

  return (
    <section className={styles.card}>
      <h2>我的收藏（{list.length}）</h2>
      {isLoading && <p className={styles.note}>讀取中…</p>}
      {isError && <p className={styles.note}>讀取失敗，請重新整理再試一次</p>}
      {!isLoading && !isError && list.length === 0 && (
        <p className={styles.note}>
          還沒有收藏，去 <Link to="/map" className={styles.link}>美食地圖</Link> 點開店家按「♡ 收藏」
        </p>
      )}
      <ul className={styles.list}>
        {list.map((shop) => (
          <li key={shop.id} className={styles.item}>
            <a href={googleMapsUrl(shop)} target="_blank" rel="noreferrer" className={styles.itemName}>
              {shop.name}
            </a>
            <span className={styles.note}>{areaNames[shop.area]}</span>
            <button
              type="button"
              className={styles.remove}
              aria-label={`取消收藏 ${shop.name}`}
              onClick={() => toggleFavorite.mutate({ shopId: shop.id, isFavorite: true })}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

// 打卡紀錄（最近 10 筆）
function Checkins() {
  const { checkins, isLoading, isError } = useCheckins()

  return (
    <section className={styles.card}>
      <h2>打卡紀錄（{checkins.length}）</h2>
      {isLoading && <p className={styles.note}>讀取中…</p>}
      {isError && <p className={styles.note}>讀取失敗，請重新整理再試一次</p>}
      {!isLoading && !isError && checkins.length === 0 && (
        <p className={styles.note}>還沒有打卡，吃完記得在店家卡片按「📍 打卡」</p>
      )}
      <ul className={styles.list}>
        {checkins.slice(0, 10).map((c) => (
          <li key={c.id} className={styles.item}>
            <span className={styles.itemName}>{shopById[c.shopId]?.name ?? '已移除的店家'}</span>
            <span className={styles.note}>{formatDate(c.date)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

// 我的評論
function MyReviews() {
  const { reviews, isLoading, isError } = useMyReviews()

  return (
    <section className={styles.card}>
      <h2>我的評論（{reviews.length}）</h2>
      {isLoading && <p className={styles.note}>讀取中…</p>}
      {isError && <p className={styles.note}>讀取失敗，請重新整理再試一次</p>}
      {!isLoading && !isError && reviews.length === 0 && (
        <p className={styles.note}>還沒有評論，在美食地圖點開店家就能打星星和留言</p>
      )}
      <ul className={styles.list}>
        {reviews.map((r) => (
          <li key={r.shopId} className={styles.review}>
            <div className={styles.item}>
              <span className={styles.itemName}>{shopById[r.shopId]?.name ?? '已移除的店家'}</span>
              <Stars value={r.rating} />
            </div>
            {r.text && <p className={styles.note}>{r.text}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
