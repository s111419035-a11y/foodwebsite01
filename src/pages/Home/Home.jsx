import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setArea } from '../../store/filterSlice'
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
          <p className={styles.sub}>北教大周邊 60 多家店，一張地圖找齊</p>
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
        <p className={styles.placeholder}>接上 Firebase 後顯示打卡與評分最高的店家</p>
      </section>
    </div>
  )
}
