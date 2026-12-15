import { motion } from 'framer-motion'
import angelPig from '../../assets/angel-pig.webp'
import devilPig from '../../assets/devil-pig.webp'
import styles from './PigFight.module.css'

// 煙塵雲：好幾顆圓圓的「雲朵」疊在一起，各自用不同速度脹大縮小，看起來像在翻滾
// x、y 是相對雲中心的位置（px），size 是直徑
// 雲整體往下放一點，讓兩隻豬的頭可以從雲上面探出來
const puffs = [
  { x: 0, y: 18, size: 96, dur: 0.5 },
  { x: -52, y: 26, size: 66, dur: 0.42 },
  { x: 54, y: 24, size: 70, dur: 0.46 },
  { x: -26, y: -12, size: 56, dur: 0.38 },
  { x: 28, y: -14, size: 58, dur: 0.44 },
  { x: -24, y: 54, size: 52, dur: 0.4 },
  { x: 28, y: 56, size: 50, dur: 0.48 },
  { x: -78, y: 44, size: 36, dur: 0.36 },
  { x: 80, y: 46, size: 34, dur: 0.4 },
]

// 打架時冒出來的小星星（位置、出現的時間差）
const sparks = [
  { x: -85, y: -50, delay: 0 },
  { x: 90, y: -35, delay: 0.25 },
  { x: -70, y: 55, delay: 0.5 },
  { x: 80, y: 60, delay: 0.15 },
  { x: 0, y: -80, delay: 0.4 },
]

// 吵架動畫：兩隻豬衝向中間 → 撞成一團煙塵 → 在煙塵裡扭打，偶爾探出頭
export default function PigFight() {
  return (
    <div className={styles.stage} aria-hidden="true">
      {/* 天使豬：外層負責「衝進來」（只播一次），內層負責在雲裡扭打（一直重複） */}
      <motion.div
        className={`${styles.pigWrap} ${styles.angel}`}
        initial={{ x: -170 }}
        animate={{ x: -58 }}
        transition={{ duration: 0.3, ease: 'easeIn' }}
      >
        <motion.img
          src={angelPig}
          alt=""
          className={styles.pig}
          animate={{ x: [0, -10, 4, -6, 0], y: [0, -16, 0, -8, 0], rotate: [8, -6, 10, -4, 8] }}
          transition={{ duration: 0.9, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* 惡魔豬：從右邊衝進來 */}
      <motion.div
        className={`${styles.pigWrap} ${styles.devil}`}
        initial={{ x: 170 }}
        animate={{ x: 58 }}
        transition={{ duration: 0.3, ease: 'easeIn' }}
      >
        <motion.img
          src={devilPig}
          alt=""
          className={styles.pig}
          animate={{ x: [0, 8, -4, 10, 0], y: [0, -6, -18, 0, 0], rotate: [-8, 6, -10, 4, -8] }}
          transition={{ duration: 0.8, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* 煙塵雲：兩隻豬撞到的瞬間（0.3 秒後）彈出來，蓋住兩隻豬的身體 */}
      <motion.div
        className={styles.cloud}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, rotate: [0, -3, 3, 0] }}
        transition={{
          scale: { delay: 0.3, type: 'spring', stiffness: 260, damping: 14 },
          opacity: { delay: 0.3, duration: 0.15 },
          rotate: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        {/* 先畫一層咖啡色（外框），再在上面畫米白色（填色），
            這樣只有整朵雲的最外圈有邊，裡面不會一顆一顆分開 */}
        {['outline', 'fill'].map((layer) =>
          puffs.map((p, i) => {
            const size = layer === 'outline' ? p.size + 5 : p.size
            return (
              <motion.span
                key={layer + i}
                className={`${styles.puff} ${styles[layer]}`}
                style={{
                  width: size,
                  height: size,
                  left: `calc(50% + ${p.x}px - ${size / 2}px)`,
                  top: `calc(50% + ${p.y}px - ${size / 2}px)`,
                }}
                animate={{ scale: [1, 1.12, 0.95, 1] }}
                transition={{ duration: p.dur * 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            )
          })
        )}
      </motion.div>

      {/* 小星星：在雲的周圍一閃一閃 */}
      {sparks.map((s, i) => (
        <motion.span
          key={i}
          className={styles.spark}
          style={{ left: `calc(50% + ${s.x}px)`, top: `calc(50% + ${s.y}px)` }}
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: [0, 1.2, 0], rotate: [0, 90] }}
          transition={{ duration: 0.6, delay: 0.35 + s.delay, repeat: Infinity, repeatDelay: 0.3, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}
