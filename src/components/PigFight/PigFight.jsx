import { motion } from 'framer-motion'
import angelPeek from '../../assets/angel-peek.webp'
import devilTail from '../../assets/devil-tail.webp'
import styles from './PigFight.module.css'

// 灰塵團：好幾顆圓圓的「塵球」疊在一起，各自用不同速度脹大縮小，看起來像在翻滾
// x、y 是相對舞台中心的位置（px），size 是直徑
const puffs = [
  { x: 0, y: 10, size: 104, dur: 0.5 },
  { x: -56, y: 20, size: 72, dur: 0.42 },
  { x: 58, y: 18, size: 74, dur: 0.46 },
  { x: -28, y: -24, size: 64, dur: 0.38 },
  { x: 30, y: -26, size: 66, dur: 0.44 },
  { x: -26, y: 50, size: 58, dur: 0.4 },
  { x: 30, y: 52, size: 56, dur: 0.48 },
  { x: -88, y: 42, size: 40, dur: 0.36 },
  { x: 90, y: 44, size: 38, dur: 0.4 },
  // 左上這顆專門蓋住天使豬耳朵圖片的下緣（切口）
  { x: -80, y: -12, size: 66, dur: 0.42 },
]

// 從灰塵團飛出去的小塵粒（往哪個方向飛、出發的時間差）
const specks = [
  { x: -120, y: -30, delay: 0 },
  { x: 125, y: -20, delay: 0.2 },
  { x: -110, y: 70, delay: 0.35 },
  { x: 115, y: 80, delay: 0.1 },
  { x: -40, y: -95, delay: 0.45 },
  { x: 50, y: -90, delay: 0.3 },
]

// 打架時冒出來的小星星
const sparks = [
  { x: -95, y: -40, delay: 0 },
  { x: 100, y: -30, delay: 0.25 },
  { x: 0, y: -78, delay: 0.4 },
  { x: 85, y: 75, delay: 0.15 },
]

// 吵架動畫：一坨灰塵在原地翻滾，左邊露出天使豬的耳朵和光環，右邊甩出惡魔豬的尾巴
// 豬的部位放在灰塵「後面」，被灰塵蓋住一半，看起來就像兩隻豬在裡面打成一團
export default function PigFight() {
  return (
    <div className={styles.stage} aria-hidden="true">
      {/* 天使豬的耳朵＋光環：從灰塵左上方探出來，一下冒出一下縮回去 */}
      <motion.img
        src={angelPeek}
        alt=""
        className={styles.angelPeek}
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: [6, -6, 2, -4, 6], rotate: [-6, 3, -3, 4, -6], opacity: 1 }}
        transition={{
          y: { duration: 0.9, delay: 0.25, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 0.9, delay: 0.25, repeat: Infinity, ease: 'easeInOut' },
          opacity: { duration: 0.2, delay: 0.25 },
        }}
      />

      {/* 惡魔豬的尾巴：從灰塵右邊甩出來，以尾巴根部為軸左右甩 */}
      <motion.img
        src={devilTail}
        alt=""
        className={styles.devilTail}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, rotate: [-18, 14, -10, 18, -18], opacity: 1 }}
        transition={{
          scale: { duration: 0.25, delay: 0.3 },
          opacity: { duration: 0.2, delay: 0.3 },
          rotate: { duration: 0.7, repeat: Infinity, ease: 'easeInOut' },
        }}
      />

      {/* 灰塵團：一開始彈出來，之後整團左右晃 */}
      <motion.div
        className={styles.cloud}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, rotate: [0, -3, 3, 0] }}
        transition={{
          scale: { type: 'spring', stiffness: 260, damping: 14 },
          opacity: { duration: 0.15 },
          rotate: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        {/* 先畫一層深色（外框），再在上面畫灰色（填色），
            這樣只有整團的最外圈有邊，裡面不會一顆一顆分開 */}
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

      {/* 小塵粒：從中間往外飛，邊飛邊變小消失 */}
      {specks.map((s, i) => (
        <motion.span
          key={i}
          className={styles.speck}
          initial={{ x: 0, y: 0, scale: 1, opacity: 0 }}
          animate={{ x: s.x, y: s.y, scale: 0.3, opacity: [0, 0, 1, 0] }}
          transition={{
            duration: 0.7,
            delay: 0.2 + s.delay,
            repeat: Infinity,
            repeatDelay: 0.2,
            ease: 'easeOut',
            // 前 40% 的路程還在灰塵裡面，先不顯示，飛出灰塵外才看得到
            opacity: { times: [0, 0.4, 0.55, 1], duration: 0.7, delay: 0.2 + s.delay, repeat: Infinity, repeatDelay: 0.2 },
          }}
        />
      ))}

      {/* 小星星：在灰塵周圍一閃一閃 */}
      {sparks.map((s, i) => (
        <motion.span
          key={i}
          className={styles.spark}
          style={{ left: `calc(50% + ${s.x}px)`, top: `calc(50% + ${s.y}px)` }}
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: [0, 1.2, 0], rotate: [0, 90] }}
          transition={{ duration: 0.6, delay: 0.3 + s.delay, repeat: Infinity, repeatDelay: 0.3, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}
