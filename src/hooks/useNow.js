import { useEffect, useState } from 'react'

// 取得「現在時間」，每隔 interval 毫秒更新一次，畫面上的營業狀態、倒數計時才會跟著變
export function useNow(interval = 60 * 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval)
    return () => clearInterval(id) // 離開頁面時停掉計時器
  }, [interval])
  return now
}
