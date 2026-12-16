import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { shops } from '../../data/shops'
import { spreadShops } from '../../utils/mapHelpers'
import { matchTags } from '../../utils/shopTags'
import { useNow } from '../../hooks/useNow'
import FilterBar from '../../components/FilterBar/FilterBar'
import ShopMap from '../../components/ShopMap/ShopMap'
import ShopCard from '../../components/ShopCard/ShopCard'
import styles from './MapPage.module.css'

const areaOrder = ['lane118', 'opposite', 'cafeteria', 'techStation']

export default function MapPage() {
  const { category, area, tags } = useSelector((state) => state.filter) // Redux：篩選條件
  const now = useNow() // 每分鐘更新，「現在有開」標籤才會跟著時間變
  // 從首頁排行點進來時，網址會帶著 state.shopId，一進來就選好那家店
  const location = useLocation()
  const [selectedId, setSelectedId] = useState(location.state?.shopId ?? null) // useState：目前選到哪家店
  const cardRefs = useRef({})

  // 帶著店家進來時，捲到那張卡片
  useEffect(() => {
    const id = location.state?.shopId
    if (!id) return
    const timer = setTimeout(() => {
      cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 400)
    return () => clearTimeout(timer)
  }, [location.state])

  // 先把同位置的店錯開，再依區域排序（只算一次）
  const allShops = useMemo(
    () =>
      spreadShops(shops).sort(
        (a, b) => areaOrder.indexOf(a.area) - areaOrder.indexOf(b.area) || a.id.localeCompare(b.id),
      ),
    [],
  )

  const visible = allShops.filter(
    (s) =>
      (category === 'all' || s.category === category) &&
      (area === 'all' || s.area === area) &&
      matchTags(s, tags, now),
  )
  const selected = visible.find((s) => s.id === selectedId) ?? null

  // 點清單卡片：選取／取消選取
  const handleSelect = (id) => setSelectedId((cur) => (cur === id ? null : id))

  // 地圖上按「詳細資訊」：選取並捲到那張卡片（只有按了才捲動）
  const handleDetail = (id) => {
    setSelectedId(id)
    setTimeout(() => {
      cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>美食地圖</h1>
        <FilterBar count={visible.length} />
      </header>

      <div className={styles.layout}>
        <section className={styles.mapArea} aria-label="地圖">
          <ShopMap
            shops={visible}
            selected={selected}
            filterKey={`${category}-${area}-${tags.join(',')}`}
            onSelect={setSelectedId}
            onDetail={handleDetail}
          />
        </section>

        <section className={styles.listArea} aria-label="店家清單">
          {visible.length === 0 ? (
            <p className={styles.empty}>這個條件下沒有店家，換個分類、區域或少選一個標籤試試看</p>
          ) : (
            <motion.ul layout className={styles.list}>
              <AnimatePresence initial={false}>
                {visible.map((shop) => (
                  <ShopCard
                    key={shop.id}
                    ref={(el) => (cardRefs.current[shop.id] = el)}
                    shop={shop}
                    active={selectedId === shop.id}
                    onSelect={handleSelect}
                  />
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </section>
      </div>
    </div>
  )
}
