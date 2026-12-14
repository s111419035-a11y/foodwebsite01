import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { useReviewMutations, useShopReviews } from '../../hooks/useReviews'
import styles from './Reviews.module.css'

const MAX_LENGTH = 200 // 留言字數上限（安全規則也會檢查）

// 店家卡片展開後的「評論」區：平均星等、大家的留言、我的評論表單
export default function Reviews({ shopId }) {
  const user = useSelector((state) => state.user.current)
  const { reviews, average, isLoading, isError } = useShopReviews(shopId)
  const myReview = user ? reviews.find((r) => r.uid === user.uid) : null
  const others = reviews.filter((r) => r.uid !== user?.uid)

  return (
    <section className={styles.wrap} aria-label="評論">
      <h3 className={styles.title}>
        大家的評論
        {average !== null && (
          <span className={styles.average}>
            ★ {average}（{reviews.length} 則）
          </span>
        )}
      </h3>

      {user ? (
        <ReviewForm shopId={shopId} myReview={myReview} />
      ) : (
        <p className={styles.hint}>登入後可以留下星等和評論</p>
      )}

      {isLoading && <p className={styles.hint}>讀取評論中…</p>}
      {isError && <p className={styles.hint}>評論讀取失敗，請稍後再試</p>}
      {!isLoading && !isError && reviews.length === 0 && (
        <p className={styles.hint}>還沒有人評論，來當第一個吧！</p>
      )}

      <ul className={styles.list}>
        {others.map((r) => (
          <li key={r.uid} className={styles.item}>
            <div className={styles.itemHead}>
              <span className={styles.name}>{r.name}</span>
              <Stars value={r.rating} />
            </div>
            {r.text && <p>{r.text}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}

// 我的評論表單：沒寫過是「送出」，寫過可以「更新」或「刪除」
function ReviewForm({ shopId, myReview }) {
  const { save, remove } = useReviewMutations(shopId)
  const [rating, setRating] = useState(myReview?.rating ?? 0)
  const [text, setText] = useState(myReview?.text ?? '')
  const [saved, setSaved] = useState(false)

  // 評論讀進來之後，把舊的內容放進表單
  useEffect(() => {
    setRating(myReview?.rating ?? 0)
    setText(myReview?.text ?? '')
  }, [myReview?.rating, myReview?.text])

  const handleSubmit = (e) => {
    e.preventDefault() // 不要讓表單重新整理頁面
    if (rating === 0) return
    save.mutate(
      { rating, text: text.trim() },
      {
        onSuccess: () => {
          setSaved(true)
          setTimeout(() => setSaved(false), 2000)
        },
      },
    )
  }

  const busy = save.isPending || remove.isPending

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.formRow}>
        <span className={styles.hint}>{myReview ? '我的評論' : '你覺得這家如何？'}</span>
        <StarPicker value={rating} onChange={setRating} />
      </div>
      <textarea
        className={styles.textarea}
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, MAX_LENGTH))}
        placeholder="分享一下吃起來怎麼樣（可以不寫）"
        rows={2}
        aria-label="評論內容"
      />
      <div className={styles.formRow}>
        <span className={styles.hint}>
          {text.length} / {MAX_LENGTH}
        </span>
        <div className={styles.buttons}>
          {myReview && (
            <button
              type="button"
              className={styles.secondary}
              onClick={() => remove.mutate()}
              disabled={busy}
            >
              刪除
            </button>
          )}
          <button type="submit" className={styles.primary} disabled={busy || rating === 0}>
            {busy ? '儲存中…' : saved ? '✓ 已儲存' : myReview ? '更新' : '送出'}
          </button>
        </div>
      </div>
      {rating === 0 && <p className={styles.hint}>先點星星評分才能送出</p>}
      {(save.isError || remove.isError) && (
        <p className={styles.error} role="alert">
          儲存失敗，請確認網路後再試一次
        </p>
      )}
    </form>
  )
}

// 可以點的星星（1～5 顆）
function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0) // 滑鼠移到第幾顆
  const shown = hover || value

  return (
    <div className={styles.picker} role="radiogroup" aria-label="星等" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <motion.button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} 顆星`}
          className={`${styles.star} ${n <= shown ? styles.starOn : ''}`}
          whileTap={{ scale: 1.4 }} // 點下去星星會彈一下
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >
          ★
        </motion.button>
      ))}
    </div>
  )
}

// 只顯示用的星星
function Stars({ value }) {
  return (
    <span className={styles.stars} aria-label={`${value} 顆星`}>
      {'★'.repeat(value)}
      <span className={styles.starsOff}>{'★'.repeat(5 - value)}</span>
    </span>
  )
}

// 讓其他頁面（Foodprint）也能用同樣的星星
export { Stars }
