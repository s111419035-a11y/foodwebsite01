import { useState } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { useAddCheckin, useCheckins, useFavorites, useToggleFavorite } from '../../hooks/useFoodprint'
import styles from './FoodprintButtons.module.css'

// 收藏（愛心）和打卡按鈕：美食地圖的店家卡片、抽店結果都會用到
export default function FoodprintButtons({ shopId }) {
  const user = useSelector((state) => state.user.current)
  const { favorites } = useFavorites()
  const { checkins } = useCheckins()
  const toggleFavorite = useToggleFavorite()
  const addCheckin = useAddCheckin()
  const [justChecked, setJustChecked] = useState(false) // 剛打卡完，顯示「已打卡」

  // 沒登入：提示登入後才能用（登入按鈕在右上角）
  if (!user) {
    return <span className={styles.hint}>登入後可以收藏和打卡</span>
  }

  const isFavorite = favorites.includes(shopId)
  const times = checkins.filter((c) => c.shopId === shopId).length // 在這家打卡過幾次

  const handleCheckin = () => {
    addCheckin.mutate(shopId, {
      onSuccess: () => {
        setJustChecked(true)
        setTimeout(() => setJustChecked(false), 2000)
      },
    })
  }

  return (
    <div className={styles.wrap}>
      <motion.button
        type="button"
        className={`${styles.btn} ${isFavorite ? styles.on : ''}`}
        aria-pressed={isFavorite}
        whileTap={{ scale: 0.85 }} // 按下去縮一下
        onClick={() => toggleFavorite.mutate({ shopId, isFavorite })}
      >
        {isFavorite ? '♥ 已收藏' : '♡ 收藏'}
      </motion.button>

      <motion.button
        type="button"
        className={styles.btn}
        whileTap={{ scale: 0.85 }}
        onClick={handleCheckin}
        disabled={addCheckin.isPending}
      >
        {addCheckin.isPending ? '打卡中…' : justChecked ? '✓ 已打卡' : '📍 打卡'}
      </motion.button>

      {times > 0 && <span className={styles.hint}>吃過 {times} 次</span>}

      {(toggleFavorite.isError || addCheckin.isError) && (
        <span className={styles.error} role="alert">
          存檔失敗，請確認網路後再試一次
        </span>
      )}
    </div>
  )
}
