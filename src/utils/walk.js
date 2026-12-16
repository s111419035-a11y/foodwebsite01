// 走路時間小工具：算從學校走到店家大概要幾分鐘

// 學校的起點：學生活動中心（學餐所在的那棟），在校園中間
export const CAMPUS = { lat: 25.0233683, lng: 121.5464401 }

// 兩個經緯度之間的直線距離（公尺），用 Haversine 公式
export function distanceMeters(a, b) {
  const R = 6371000 // 地球半徑（公尺）
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// 走路單程幾分鐘：直線距離 × 1.3（街道會繞路），走路速度每分鐘約 70 公尺，最少算 1 分鐘
export function walkMinutes(shop) {
  const meters = distanceMeters(CAMPUS, shop) * 1.3
  return Math.max(1, Math.ceil(meters / 70))
}

// 吃（或買）要花幾分鐘：正餐坐下來吃比較久，飲料買了就走
export const EAT_MINUTES = { meal: 20, snack: 12, drink: 5 }

// 排隊、點餐等等的緩衝時間
const BUFFER = 3

// 來回加上吃的時間，總共要幾分鐘
export function tripMinutes(shop) {
  return walkMinutes(shop) * 2 + (EAT_MINUTES[shop.category] ?? 15) + BUFFER
}
