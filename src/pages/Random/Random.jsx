import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { setArea, setCategory } from '../../store/filterSlice'
import { shops, areaNames, categoryNames } from '../../data/shops'
import { googleMapsUrl } from '../../utils/mapHelpers'
import { useFavorites } from '../../hooks/useFoodprint'
import FoodprintButtons from '../../components/FoodprintButtons/FoodprintButtons'
import angelPig from '../../assets/angel-pig.webp'
import devilPig from '../../assets/devil-pig.webp'
import PigDuo from '../../components/PigDuo/PigDuo'
import styles from './Random.module.css'

// 豬豬吵架時隨機說的台詞
const angelLines = ['吃健康一點啦！', '這間很好吃喔～', '聽我的準沒錯！']
const devilLines = ['不要！吃那間！', '我要吃炸的！', '吵什麼，打一架！']

// 選題時兩隻豬的對話
const questionLines = [
  ['angel', '慢慢選，不急～'],
  ['devil', '快點選啦，好餓！'],
]

// 從陣列裡隨機挑一個
function pickOne(list) {
  return list[Math.floor(Math.random() * list.length)]
}

// 兩個問題的選項（'all' 代表都可以）
const categoryOptions = [...Object.entries(categoryNames), ['all', '都可以']]
const areaOptions = [...Object.entries(areaNames), ['all', '都可以']]

// 「吃什麼？」抽店頁
// 流程（phase）：askCategory 問想吃什麼 → askArea 問在哪一區 → fighting 豬豬吵架 → result 聖廚公布結果
export default function Random() {
  // 選的類別、區域存在 Redux，跟美食地圖共用（抽完去地圖頁也會是同樣的篩選）
  const dispatch = useDispatch()
  const { category, area } = useSelector((state) => state.filter)

  const [phase, setPhase] = useState('askCategory')
  const [result, setResult] = useState(null) // 抽到的店
  const [winner, setWinner] = useState('angel') // 哪隻豬吵贏了
  const [excluded, setExcluded] = useState([]) // 按過「這間不要」的店家 id
  const [onlyFav, setOnlyFav] = useState(false) // 是否只抽收藏的店

  // 登入後才有收藏（沒登入時是空陣列）
  const { favorites } = useFavorites()
  const timerRef = useRef(null)

  // 使用者在系統設定「減少動態效果」時，吵架時間縮短（易用性）
  const reduceMotion = useReducedMotion()
  const fightTime = reduceMotion ? 300 : 2200

  // 算出某個條件下有幾家店（沒被排除的）
  // fav：是否只算收藏的店
  const countShops = (cat, ar, fav = onlyFav) =>
    shops.filter(
      (shop) =>
        (cat === 'all' || shop.category === cat) &&
        (ar === 'all' || shop.area === ar) &&
        (!fav || favorites.includes(shop.id)) &&
        !excluded.includes(shop.id),
    )

  // 目前條件下可以抽的店家
  const candidates = countShops(category, area)

  // 離開頁面時把計時器清掉，避免更新已經關掉的頁面
  useEffect(() => () => clearTimeout(timerRef.current), [])

  // 開始抽：先讓豬豬吵一下，時間到再公布結果
  // pool：要抽的店家清單（不傳就用目前的 candidates）
  const draw = (pool = candidates) => {
    if (pool.length === 0) return
    setPhase('fighting')
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setResult(pickOne(pool))
      setWinner(pickOne(['angel', 'devil']))
      setPhase('result')
    }, fightTime)
  }

  // 第一題選「只抽我的收藏」：不用再問區域，直接開抽
  const chooseFavorites = () => {
    setOnlyFav(true)
    dispatch(setCategory('all'))
    dispatch(setArea('all'))
    draw(countShops('all', 'all', true))
  }

  // 第一題：選類別
  const chooseCategory = (id) => {
    setOnlyFav(false)
    dispatch(setCategory(id))
    setPhase('askArea')
  }

  // 第二題：選區域，選完馬上開抽
  // 這裡直接用 id 算清單，因為 dispatch 後 Redux 的值要等下一次畫面更新才會變
  const chooseArea = (id) => {
    dispatch(setArea(id))
    draw(countShops(category, id))
  }

  // 這間不要：加進排除清單，馬上再抽一次
  const skip = () => {
    setExcluded((list) => [...list, result.id])
    draw(candidates.filter((shop) => shop.id !== result.id))
  }

  // 重新選條件：回到第一題，排除清單也清空
  const restart = () => {
    setExcluded([])
    setOnlyFav(false)
    setResult(null)
    setPhase('askCategory')
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>吃什麼？</h1>
        <p className={styles.sub}>回答兩個問題，讓天使豬和惡魔豬幫你決定</p>
      </header>

      {/* 舞台：依照 phase 換成不同畫面，AnimatePresence 讓切換時有淡入淡出 */}
      <section className={styles.stage} aria-live="polite">
        <AnimatePresence mode="wait">
          {phase === 'askCategory' && (
            <Question
              key="askCategory"
              step="1 / 2"
              title="今天想吃什麼？"
              options={categoryOptions.map(([id, name]) => ({
                id,
                name,
                count: countShops(id, 'all', false).length,
              }))}
              onChoose={chooseCategory}
              // 登入而且有收藏才出現「只抽我的收藏」
              extra={
                favorites.length > 0 && {
                  name: '♥ 只抽我的收藏',
                  count: countShops('all', 'all', true).length,
                  onClick: chooseFavorites,
                }
              }
            />
          )}

          {phase === 'askArea' && (
            <Question
              key="askArea"
              step="2 / 2"
              title="要去哪一區？"
              options={areaOptions.map(([id, name]) => ({
                id,
                name,
                count: countShops(category, id, false).length,
              }))}
              onChoose={chooseArea}
              onBack={() => setPhase('askCategory')}
            />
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
              {/* 吵贏的那隻豬跳出來 */}
              <motion.div
                className={styles.winner}
                initial={{ y: 30, rotate: -15, opacity: 0 }}
                animate={{ y: 0, rotate: [0, -10, 10, 0], opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                <img src={winner === 'angel' ? angelPig : devilPig} alt="" className={styles.winnerPig} />
                <span className={styles.winnerText}>
                  {winner === 'angel' ? '天使豬吵贏了！' : '惡魔豬吵贏了！'}
                </span>
              </motion.div>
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
              <FoodprintButtons shopId={result.id} />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 抽完才出現的按鈕 */}
      {phase === 'result' && (
        <div className={styles.actions}>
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
          <button type="button" className={styles.textBtn} onClick={restart}>
            重新選條件
          </button>
        </div>
      )}

      {/* 系統狀態能見度：讓使用者知道目前條件和排除了幾家 */}
      {phase === 'result' && (
        <p className={styles.status}>
          {onlyFav
            ? '我的收藏'
            : `${category === 'all' ? '全部類別' : categoryNames[category]}・${
                area === 'all' ? '全部區域' : areaNames[area]
              }`}
          ・剩 {candidates.length} 家
          {excluded.length > 0 && `（已排除 ${excluded.length} 家）`}
        </p>
      )}
    </div>
  )
}

// 問題卡：一個標題加一排選項按鈕，每個選項旁邊標出有幾家店
// extra：額外的特別選項（例如「只抽我的收藏」），沒有就不顯示
function Question({ step, title, options, onChoose, onBack, extra }) {
  return (
    <motion.div
      className={styles.question}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
    >
      <PigDuo size="sm" showVs lines={questionLines} />
      <p className={styles.step}>{step}</p>
      <h2>{title}</h2>
      <div className={styles.options}>
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={styles.option}
            onClick={() => onChoose(opt.id)}
            disabled={opt.count === 0} // 沒有店的選項不能按（預防錯誤）
          >
            {opt.name}
            <span className={styles.count}>{opt.count} 家</span>
          </button>
        ))}
        {extra && (
          <button
            type="button"
            className={`${styles.option} ${styles.favOption}`}
            onClick={extra.onClick}
            disabled={extra.count === 0}
          >
            {extra.name}
            <span className={styles.count}>{extra.count} 家</span>
          </button>
        )}
      </div>
      {onBack && (
        <button type="button" className={styles.textBtn} onClick={onBack}>
          ← 上一題
        </button>
      )}
    </motion.div>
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
        <motion.img
          src={angelPig}
          alt=""
          className={styles.pig}
          animate={{ x: [0, 40, 10, 50, 0], rotate: [0, 10, -10, 10, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
        {/* 煙塵：一直放大縮小、左右抖動 */}
        <motion.span
          className={styles.dust}
          animate={{ scale: [1, 1.3, 0.9, 1.2, 1], x: [0, -6, 6, -4, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          💨💥💨
        </motion.span>
        <motion.img
          src={devilPig}
          alt=""
          className={styles.pig}
          animate={{ x: [0, -40, -10, -50, 0], rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      </div>
      <div className={styles.lines}>
        <p className={styles.angelLine}>天使豬：{angelLine}</p>
        <p className={styles.devilLine}>惡魔豬：{devilLine}</p>
      </div>
    </motion.div>
  )
}
