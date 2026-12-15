import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import styles from './ShopMap.module.css'

const CENTER = [25.0245, 121.5448] // 北教大周邊
const LABEL_ZOOM = 18 // 放大到這個程度，圖釘旁直接顯示店名

// 有沒有滑鼠（電腦 true、手機平板 false）：決定要不要用「移上去顯示」
const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches

// 監聽地圖縮放，把目前的縮放等級告訴外面
function ZoomWatcher({ onZoom }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) })
  useEffect(() => onZoom(map.getZoom()), [map, onZoom]) // 一開始先回報一次
  return null
}
// 地圖可以拖動的範圍（比店家分布再大一點，放大時拖到邊邊才不會被彈回來）
const BOUNDS = [
  [25.017, 121.5355],
  [25.032, 121.5545],
]

// 圖釘：用 CSS 畫的小圓點，顏色依分類（正餐灰、飲料棕、甜點黃）
function pinIcon(category, active) {
  const size = active ? 28 : 18
  return L.divIcon({
    className: '',
    html: `<span class="${styles.pin} ${styles[category]} ${active ? styles.active : ''}"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  })
}

// 地圖外框大小改變時（換頁動畫、手機轉向、RWD），通知 Leaflet 重新計算，
// 不然 Leaflet 以為地圖是 0×0，底圖就不會載入，只剩灰白一片
function AutoResize() {
  const map = useMap()
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    const timer = setTimeout(() => map.invalidateSize(), 400) // 換頁動畫結束後再算一次
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [map])
  return null
}

// 店名標籤避免重疊：由評分高的開始放，會跟已經放好的標籤疊到的就先藏起來
// 每次縮放、拖動結束後重新計算
function LabelCuller({ enabled }) {
  const map = useMap()
  useEffect(() => {
    if (!enabled) return
    const cull = () => {
      const labels = [...map.getContainer().querySelectorAll('[data-label-rank]')].map((el) => ({
        tooltip: el.closest('.leaflet-tooltip'),
        rank: Number(el.dataset.labelRank),
      }))
      labels.sort((a, b) => b.rank - a.rank) // 評分高的優先顯示
      const placed = []
      labels.forEach(({ tooltip }) => {
        if (!tooltip) return
        tooltip.style.visibility = 'visible'
        const r = tooltip.getBoundingClientRect()
        const overlap = placed.some(
          (p) => r.left < p.right + 2 && r.right > p.left - 2 && r.top < p.bottom + 1 && r.bottom > p.top - 1,
        )
        if (overlap) tooltip.style.visibility = 'hidden'
        else placed.push(r)
      })
    }
    const timer = setTimeout(cull, 50) // 等標籤畫出來再算
    map.on('zoomend moveend', cull)
    return () => {
      clearTimeout(timer)
      map.off('zoomend moveend', cull)
    }
  })
  return null
}

// 選到店家時，地圖飛過去
function FlyToSelected({ shop }) {
  const map = useMap()
  useEffect(() => {
    if (shop) map.flyTo([shop.mapLat, shop.mapLng], 18, { duration: 0.6 })
  }, [shop, map])
  return null
}

// 換篩選條件時，地圖自動縮放到剛好看得到所有店家
function FitToShops({ shops, filterKey }) {
  const map = useMap()
  useEffect(() => {
    if (shops.length === 0) return
    const bounds = L.latLngBounds(shops.map((s) => [s.mapLat, s.mapLng]))
    map.flyToBounds(bounds, { padding: [40, 40], maxZoom: 18, duration: 0.6 })
    // 只在篩選條件改變時執行
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey, map])
  return null
}

export default function ShopMap({ shops, selected, filterKey, onSelect, onDetail }) {
  const [zoom, setZoom] = useState(17)
  const showLabels = zoom >= LABEL_ZOOM

  return (
    <div className={styles.wrap}>
      <MapContainer
        center={CENTER}
        zoom={17}
        minZoom={16}
        maxZoom={19}
        maxBounds={BOUNDS}
        maxBoundsViscosity={1} // 拖到邊界就停住，不要彈回來
        bounceAtZoomLimits={false} // 手機雙指放大超過最大時，不要彈回來
        className={styles.map}
        scrollWheelZoom
      >
        {/* 免費底圖：OpenStreetMap 官方圖磚，不需要 API 金鑰，用 CSS 調成米白色系 */}
        {/* （原本用的 CARTO 底圖後來改成要 API 金鑰，所以換掉） */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 貢獻者'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <AutoResize />

        {shops.map((shop) => (
          <Marker
            key={shop.id}
            position={[shop.mapLat, shop.mapLng]}
            icon={pinIcon(shop.category, selected?.id === shop.id)}
            zIndexOffset={selected?.id === shop.id ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(shop.id) }}
          >
            {showLabels ? (
              // 放大時：店名一直顯示在圖釘右邊（手機也看得到）
              <Tooltip
                key="label"
                permanent
                direction="right"
                offset={[10, 0]}
                className={styles.label}
              >
                {/* data-label-rank：給 LabelCuller 判斷誰比較重要（選到的店最優先） */}
                <span data-label-rank={selected?.id === shop.id ? 99 : shop.rating ?? 0}>
                  {shop.shortName || shop.name}
                </span>
              </Tooltip>
            ) : (
              // 還沒放大、而且是電腦：滑鼠移到圖釘上才顯示店家資訊
              canHover && (
                <Tooltip key="hover" direction="top" offset={[0, -10]} className={styles.hoverTip}>
                  <strong>{shop.name}</strong>
                  <span>
                    {[shop.type, shop.rating && `★ ${shop.rating}`].filter(Boolean).join('・')}
                  </span>
                </Tooltip>
              )
            )}
            <Popup>
              <div className={styles.popup}>
                <strong>{shop.name}</strong>
                <span>
                  {[shop.type, shop.price, shop.rating && `★ ${shop.rating}`].filter(Boolean).join('・')}
                </span>
                <button type="button" onClick={() => onDetail(shop.id)}>
                  詳細資訊
                </button>
              </div>
            </Popup>
          </Marker>
        ))}

        <ZoomWatcher onZoom={setZoom} />
        <LabelCuller enabled={showLabels} />
        <FlyToSelected shop={selected} />
        <FitToShops shops={shops} filterKey={filterKey} />
      </MapContainer>

      <div className={styles.legend} aria-hidden="true">
        <span><i className={styles.meal} />正餐</span>
        <span><i className={styles.drink} />飲料</span>
        <span><i className={styles.snack} />甜點小吃</span>
      </div>
    </div>
  )
}
