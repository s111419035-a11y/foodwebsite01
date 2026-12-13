import { useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import FilterBar from '../../components/FilterBar/FilterBar'
import { shops, areaNames, categoryNames } from '../../data/shops'
import { googleMapsUrl } from '../../utils/mapHelpers'
import styles from './Random.module.css'

// 豬豬吵架時隨機說的台詞
const angelLines = ['吃健康一點啦！', '這間很好吃喔～', '聽我的準沒錯！']
const devilLines = ['不要！吃那間！', '我要吃炸的！', '吵什麼，打一架！']

// 從陣列裡隨機挑一個
function pickOne(list) {
  return list[Math.floor(Math.random() * list.length)]
}

// 「吃什麼？」抽店頁
// 流程（phase）：idle 還沒抽 → fighting 天使豬與惡魔豬吵架 → result 聖廚公布結果
export default function Random() {
  // 分類、區域跟美食地圖共用同一份 Redux 篩選條件
  const { category, area } = useSelector((state) => state.filter)

  const [phase, setPhase] = useState('idle')
  const [result, setResult] = useState(null) // 抽到的店
  const [excluded, setExcluded] = useState([]) // 按過「這間不要」的店家 id
  const timerRef = useRef(null)

  // 使用者在系統設定「減少動態效果」時，吵架時間縮短（易用性）
  const reduceMotion = useReducedMotion()
  const fightTime = reduceMotion ? 300 : 2200

  // 符合條件、而且沒被排除的店家
  const candidates = useMemo(
    () =>
      shops.filter(
        (shop) =>
          (category === 'all' || shop.category === category) &&
          (area === 'all' || shop.area === area) &&
          !excluded.includes(shop.id),
      ),
    [category, area, excluded],
  )

  // 離開頁面時把計時器清掉，避免更新已經關掉的頁面
  useEffect(() => () => clearTimeout(timerRef.current), [])

  // 開始抽：先讓豬豬吵一下，時間到再公布結果
  // skipIds：這次要額外排除的店。按「這間不要」時傳入，因為 setExcluded 要等畫面更新後才生效
  const draw = (skipIds = []) => {
    const pool = candidates.filter((shop) => !skipIds.includes(shop.id))
    if (pool.length === 0) return
    setPhase('fighting')
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setResult(pickOne(pool))
      setPhase('result')
    }, fightTime)
  }

  // 這間不要：加進排除清單，馬上再抽一次
  const skip = () => {
    setExcluded((list) => [...list, result.id])
    draw([result.id])
  }

  // 清空排除清單，所有店家重新加入
  const resetExcluded = () => {
    setExcluded([])
    setPhase('idle')
    setResult(null)
  }

  const noShops = candidates.length === 0

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>吃什麼？</h1>
        <p className={styles.sub}>選好類別和區域，讓天使豬和惡魔豬幫你決定</p>
      </header>

      <FilterBar count={candidates.length} />

      {excluded.length > 0 && (
        <p className={styles.excludedNote}>
          已排除 {excluded.length} 家
          <button type="button" className={styles.textBtn} onClick={resetExcluded}>
            全部加回來
          </button>
        </p>
      )}

      {/* 舞台：依照 phase 換成不同畫面，AnimatePresence 讓切換時有淡入淡出 */}
      <section className={styles.stage} aria-live="polite">
        <AnimatePresence mode="wait">
          {phase === 'idle' && (
            <motion.div
              key="idle"
              className={styles.idle}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.pigs} aria-hidden="true">
                <span className={styles.pig}>😇🐷</span>
                <span className={styles.vs}>VS</span>
                <span className={styles.pig}>😈🐷</span>
              </div>
              <p>{noShops ? '這個條件沒有店家，換個類別或區域試試' : '準備好了就按下面的按鈕！'}</p>
            </motion.div>
          )}

          {phase === 'fighting' && <Fight key="fight" />}

          {phase === 'result' && result && (
            <motion.div
              key={result.id} // 換一家店時 key 不同，會重播出場動畫
              className={styles.result}
              initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            >
              <p className={styles.chef}>
                <span aria-hidden="true">👨‍🍳</span> 聖廚宣布：今天就吃
              </p>
              <h2 className={styles.shopName}>{result.name}</h2>
              <p className={styles.meta}>
                {areaNames[result.area]}・{categoryNames[result.category]}
                {result.type && `・${result.type}`}
              </p>
              {result.desc && <p className={styles.desc}>{result.desc}</p>}
              <ul className={styles.facts}>
                {result.rating && <li>★ {result.rating}</li>}
                {result.price && <li>{result.price}</li>}
                {result.hours && <li>{result.hours}</li>}
              </ul>
              <a
                className={styles.mapLink}
                href={googleMapsUrl(result)}
                target="_blank"
                rel="noreferrer"
              >
                在 Google Maps 開啟
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className={styles.actions}>
        {phase === 'result' ? (
          <>
            <button type="button" className={styles.primary} onClick={() => draw()}>
              再抽一次
            </button>
            <button
              type="button"
              className={styles.secondary}
              onClick={skip}
              disabled={candidates.length <= 1}
            >
              這間不要
            </button>
          </>
        ) : (
          <button
            type="button"
            className={styles.primary}
            onClick={() => draw()}
            disabled={phase === 'fighting' || noShops}
          >
            {phase === 'fighting' ? '豬豬吵架中…' : '開始抽店'}
          </button>
        )}
      </div>
    </div>
  )
}

// 吵架動畫：天使豬和惡魔豬衝向中間，打成一團煙塵
function Fight() {
  // 用函式當初始值，台詞只在出場時抽一次，不會每次畫面更新都換
  const [angelLine] = useState(() => pickOne(angelLines))
  const [devilLine] = useState(() => pickOne(devilLines))

  return (
    <motion.div
      className={styles.fight}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.2 }}
    >
      <div className={styles.fightRow} aria-hidden="true">
        <motion.span
          className={styles.pig}
          animate={{ x: [0, 40, 10, 50, 0], rotate: [0, 10, -10, 10, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        >
          😇🐷
        </motion.span>
        {/* 煙塵：一直放大縮小、左右抖動 */}
        <motion.span
          className={styles.dust}
          animate={{ scale: [1, 1.3, 0.9, 1.2, 1], x: [0, -6, 6, -4, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          💨💥💨
        </motion.span>
        <motion.span
          className={styles.pig}
          animate={{ x: [0, -40, -10, -50, 0], rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        >
          😈🐷
        </motion.span>
      </div>
      <div className={styles.lines}>
        <p className={styles.angelLine}>天使豬：{angelLine}</p>
        <p className={styles.devilLine}>惡魔豬：{devilLine}</p>
      </div>
    </motion.div>
  )
}
