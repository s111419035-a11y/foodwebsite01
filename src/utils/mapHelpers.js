// 同一個位置有好幾家店時（例如學餐），把它們排成一小圈，圖釘才不會疊在一起
export function spreadShops(shops) {
  const groups = new Map()
  shops.forEach((shop) => {
    const key = `${shop.lat.toFixed(6)},${shop.lng.toFixed(6)}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(shop)
  })

  const result = []
  groups.forEach((list) => {
    if (list.length === 1) {
      result.push({ ...list[0], mapLat: list[0].lat, mapLng: list[0].lng })
      return
    }
    const radius = 0.00012 // 約 13 公尺
    list.forEach((shop, i) => {
      const angle = (2 * Math.PI * i) / list.length
      result.push({
        ...shop,
        mapLat: shop.lat + radius * Math.sin(angle),
        mapLng: shop.lng + (radius * Math.cos(angle)) / Math.cos((shop.lat * Math.PI) / 180),
      })
    })
  })
  return result
}

// 「在 Google Maps 開啟」：用店名＋地址組成搜尋網址，不需要金鑰
export function googleMapsUrl(shop) {
  const query = encodeURIComponent(`${shop.name} ${shop.address ?? ''}`)
  return `https://www.google.com/maps/search/?api=1&query=${query}`
}
