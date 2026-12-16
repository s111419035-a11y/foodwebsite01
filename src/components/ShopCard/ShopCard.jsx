import { forwardRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { areaNames, categoryNames } from '../../data/shops'
import { googleMapsUrl } from '../../utils/mapHelpers'
import OpenBadge from '../OpenBadge/OpenBadge'
import { tagsOf } from '../../utils/shopTags'
import FoodprintButtons from '../FoodprintButtons/FoodprintButtons'
import Reviews from '../Reviews/Reviews'
import styles from './ShopCard.module.css'

// 店家卡片：點一下選取（地圖會飛過去），選取時展開詳細資訊
const ShopCard = forwardRef(function ShopCard({ shop, active, onSelect }, ref) {
  const meta = [shop.type, shop.price].filter(Boolean).join('・')
  const tags = tagsOf(shop) // 學生專屬標籤

  return (
    <motion.li
      ref={ref}
      layout // Framer Motion layout animation：篩選時卡片會滑動到新位置
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={`${styles.card} ${active ? styles.active : ''}`}
    >
      <button
        type="button"
        className={styles.head}
        aria-expanded={active}
        onClick={() => onSelect(shop.id)}
      >
        <span className={`${styles.dot} ${styles[shop.category]}`} aria-hidden="true" />
        <span className={styles.titles}>
          <span className={styles.name}>{shop.name}</span>
          <span className={styles.meta}>
            {areaNames[shop.area]}
            {meta && `・${meta}`}
          </span>
          <span className={styles.badgeRow}>
            <OpenBadge hours={shop.hours} />
            {tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
          </span>
        </span>
        {shop.rating && <span className={styles.rating}>★ {shop.rating}</span>}
      </button>

      <AnimatePresence initial={false}>
        {active && (
          <motion.div
            key="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={styles.detailWrap}
          >
            <div className={styles.detail}>
              {shop.desc && <p className={styles.desc}>{shop.desc}</p>}
              <span className={styles.label}>分類</span>
              <span>{categoryNames[shop.category]}</span>
              {shop.hours && (
                <>
                  <span className={styles.label}>營業時間</span>
                  <span>{shop.hours}</span>
                </>
              )}
              {shop.address && (
                <>
                  <span className={styles.label}>地址</span>
                  <span>{shop.address}</span>
                </>
              )}
              {shop.note && <p className={styles.note}>{shop.note}</p>}
            </div>
            <div className={styles.actions}>
              <a href={googleMapsUrl(shop)} target="_blank" rel="noreferrer" className={styles.gmaps}>
                在 Google Maps 開啟
              </a>
              <FoodprintButtons shopId={shop.id} />
            </div>
            {/* 卡片展開時才會出現，所以只有點開的店才會去讀評論 */}
            <Reviews shopId={shop.id} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
})

export default ShopCard
