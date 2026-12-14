import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import styles from './ShopMap.module.css'

const CENTER = [25.0245, 121.5448] // 北教大周邊
const BOUNDS = [
  [25.0195, 121.539],
  [25.0295, 121.551],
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
  return (
    <div className={styles.wrap}>
      <MapContainer
        center={CENTER}
        zoom={17}
        minZoom={16}
        maxZoom={19}
        maxBounds={BOUNDS}
        className={styles.map}
        scrollWheelZoom
      >
        {/* 免費底圖（OpenStreetMap + CARTO），用 CSS 調成米白色系 */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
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
