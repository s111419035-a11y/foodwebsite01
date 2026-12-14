import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setArea, resetFilter } from '../../store/filterSlice'
import { shops, areaNames } from '../../data/shops'
import { useRanking } from '../../hooks/useReviews'
import { motion } from 'framer-motion'
import angelPig from '../../assets/angel-pig.webp'
import devilPig from '../../assets/devil-pig.webp'
import styles from './Home.module.css'

const areas = [
  { id: 'lane118', name: '118巷' },
  { id: 'opposite', name: '學校對面' },
  { id: 'cafeteria', name: '學餐' },
  { id: 'techStation', name: '科技大樓站' },
]

export default function Home() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { ranking, isLoading, isError } = useRanking(5)

  // 點排行的店：清掉篩選，帶著店家 id 跳到地圖頁
  const goShop = (shopId) => {
    dispatch(resetFilter())
    navigate('/map', { state: { shopId } })
  }

  // 點區域：先把篩選條件存進 Redux，再跳到地圖頁
  const goArea = (areaId) => {
    dispatch(setArea(areaId))
    navigate('/map')
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1>今天吃什麼？交給豬豬決定</h1>
          <p className={styles.sub}>北教大周邊 100 多家店，一張地圖找齊</p>
          <div className={styles.actions}>
            <Link to="/random" className={styles.primary}>
              開始抽店
            </Link>
            <Link to="/map" className={styles.secondary}>
              看美食地圖
            </Link>
          </div>
        </div>
        {/* 吉祥物：天使豬和惡魔豬，上下輕輕飄動 */}
        <div className={styles.heroArt}>
          <motion.img
            src={angelPig}
            alt="天使豬"
            className={styles.pig}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.img
            src={devilPig}
            alt="惡魔豬"
            className={styles.pig}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2>四個區域入口</h2>
        <div className={styles.areaGrid}>
          {areas.map((area) => (
            <button
              key={area.id}
              type="button"
              className={styles.areaCard}
              onClick={() => goArea(area.id)}
            >
              {area.name}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>校內人氣排行</h2>
        {isLoading && <p className={styles.placeholder}>讀取排行中…</p>}
        {isError && <p className={styles.placeholder}>排行讀取失敗，請稍後再試</p>}
        {!isLoading && !isError && ranking.length === 0 && (
          <p className={styles.placeholder}>還沒有人評分，去美食地圖幫店家打星星，就會出現在這裡！</p>
        )}
        <ol className={styles.ranking}>
          {ranking.map((item, i) => {
            const shop = shops.find((s) => s.id === item.shopId)
            if (!shop) return null
            return (
              <motion.li
                key={item.shopId}
                // 一個接一個滑進來
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <button type="button" className={styles.rankItem} onClick={() => goShop(shop.id)}>
                  <span className={`${styles.rankNo} ${i < 3 ? styles.top : ''}`}>{i + 1}</span>
                  <span className={styles.rankName}>
                    {shop.name}
                    <span className={styles.rankArea}>{areaNames[shop.area]}</span>
                  </span>
                  <span className={styles.rankScore}>
                    ★ {item.average}
                    <span className={styles.rankArea}>{item.count} 則</span>
                  </span>
                </button>
              </motion.li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
