import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import angelPig from '../../assets/angel-pig.webp'
import devilPig from '../../assets/devil-pig.webp'
import styles from './PigDuo.module.css'

// 兩隻豬輪流講的話（[誰講的, 內容]）
const defaultLines = [
  ['angel', '今天吃健康一點吧～'],
  ['devil', '不要，我要吃炸雞！'],
  ['angel', '那喝杯無糖綠茶？'],
  ['devil', '全糖珍奶，加大！'],
  ['angel', '好啦…交給你決定'],
]

// 吉祥物：天使豬和惡魔豬
// - 一進來從兩邊彈進來
// - 平常輕輕上下飄（天使豬飄比較高，惡魔豬像在呼吸）
// - 頭上的對話框每 2.5 秒換一句，兩隻輪流講
// - 滑鼠移上去會歪頭、點一下會跳起來
// size：'md'（首頁）或 'sm'（抽店頁）
export default function PigDuo({ size = 'md', lines = defaultLines, showVs = false }) {
  const reduceMotion = useReducedMotion() // 系統設定「減少動態效果」時不輪播、不飄
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduceMotion) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % lines.length), 2500)
    return () => clearInterval(timer)
  }, [lines.length, reduceMotion])

  const [speaker, text] = lines[index]

  return (
    <div className={`${styles.duo} ${styles[size]}`}>
      <Pig
        src={angelPig}
        alt="天使豬"
        from={-120}
        float={{ y: [0, -12, 0], rotate: [-2, 2, -2] }}
        duration={2.6}
        talking={speaker === 'angel'}
        text={text}
        reduceMotion={reduceMotion}
      />

      {showVs && (
        <motion.span
          className={styles.vs}
          animate={reduceMotion ? {} : { scale: [1, 1.25, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          aria-hidden="true"
        >
          VS
        </motion.span>
      )}

      <Pig
        src={devilPig}
        alt="惡魔豬"
        from={120}
        float={{ y: [0, -4, 0], scaleY: [1, 1.03, 1] }}
        duration={1.8}
        talking={speaker === 'devil'}
        text={text}
        reduceMotion={reduceMotion}
        dark
      />
    </div>
  )
}

// 一隻豬＋牠的對話框
function Pig({ src, alt, from, float, duration, talking, text, reduceMotion, dark = false }) {
  return (
    // 外層：進場（從旁邊彈進來）
    <motion.div
      className={styles.pigWrap}
      initial={reduceMotion ? false : { x: from, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 12 }}
    >
      {/* 對話框：輪到這隻講話才出現 */}
      <div className={styles.bubbleSlot} aria-live="polite">
        <AnimatePresence mode="wait">
          {talking && (
            <motion.p
              key={text}
              className={`${styles.bubble} ${dark ? styles.dark : ''}`}
              initial={{ opacity: 0, y: 10, scale: 0.6 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            >
              {text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* 內層：一直飄；講話的那隻會稍微變大 */}
      <motion.img
        src={src}
        alt={alt}
        className={styles.pig}
        draggable={false}
        animate={
          reduceMotion ? {} : { ...float, scale: talking ? 1.06 : 1 }
        }
        transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ rotate: dark ? 8 : -8 }} // 滑鼠移上去歪頭
        whileTap={{ y: -30, scale: 1.1 }} // 點一下跳起來
      />
    </motion.div>
  )
}
