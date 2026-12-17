// 營業時間小工具：把 shops.js 裡的中文營業時間（例如「週一至週五 11:00–14:00、17:00–20:00；週六日公休」）
// 轉成電腦看得懂的格式，再判斷「現在有沒有開」「開到幾點」

// 星期幾的字 → 從週一開始數的順序（週一 0 … 週日 6），這樣「週一至週日」才排得出來
const DAY_INDEX = { 一: 0, 二: 1, 三: 2, 四: 3, 五: 4, 六: 5, 日: 6, 天: 6 }
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

// JavaScript 的 getDay()：週日是 0、週一是 1 … 換成上面週一 0 的順序
const toWeekIndex = (jsDay) => (jsDay + 6) % 7

// 店家都在台北，所以一律用「台北時間」判斷，不管手機設定在哪個時區（出國或電腦時區設錯也不會算錯）
const taipeiFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Taipei',
  weekday: 'short',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
})
const WEEKDAY_JS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

// 某個時間點在台北是星期幾（週日 0）、當天第幾分鐘
export function taipeiClock(date = new Date()) {
  const parts = Object.fromEntries(taipeiFormat.formatToParts(date).map((p) => [p.type, p.value]))
  return { day: WEEKDAY_JS[parts.weekday], minutes: Number(parts.hour) * 60 + Number(parts.minute) }
}

// 「週一至週五、週日」→ [0,1,2,3,4,6]
function parseDays(text) {
  if (!text || text.includes('每日')) return ALL_DAYS
  const days = new Set()
  // 用「、」分開，每一段可能是「週一至週五」「週六日」「週二」
  text.split('、').forEach((part) => {
    const range = part.match(/週?([一二三四五六日天])\s*至\s*週?([一二三四五六日天])/)
    if (range) {
      let i = DAY_INDEX[range[1]]
      const end = DAY_INDEX[range[2]]
      // 例如「週二至週日」或「週日至週四」：一路往後數，超過週日就繞回週一
      for (let n = 0; n < 7; n += 1) {
        days.add(i)
        if (i === end) break
        i = (i + 1) % 7
      }
      return
    }
    // 「週六日」「週三」：把出現的每一個字都加進去
    for (const ch of part.replace(/週/g, '')) {
      if (ch in DAY_INDEX) days.add(DAY_INDEX[ch])
    }
  })
  return days.size > 0 ? [...days] : ALL_DAYS
}

// 「11:00–14:00、17:00–次日 3:30」→ [[660, 840], [1020, 1650]]（從當天 0 點算起幾分鐘，過半夜就超過 1440）
function parseTimes(text) {
  const result = []
  const re = /(\d{1,2}):(\d{2})\s*[–-]\s*(?:次日\s*)?(\d{1,2}):(\d{2})/g
  let m
  while ((m = re.exec(text))) {
    const start = Number(m[1]) * 60 + Number(m[2])
    let end = Number(m[3]) * 60 + Number(m[4])
    if (end <= start) end += 24 * 60 // 例如 11:30–03:00：結束時間在隔天
    result.push([start, end])
  }
  return result
}

// 整串營業時間 → 一週七天各自的營業時段 [[開始, 結束], ...]
// 回傳 null 代表沒有資料或看不懂
export function parseHours(hours) {
  if (!hours) return null
  const week = ALL_DAYS.map(() => [])
  if (hours.includes('暫停營業')) return week // 每天都沒開
  if (hours.includes('24 小時') || hours.includes('24小時')) {
    return ALL_DAYS.map(() => [[0, 24 * 60]])
  }

  // 括號裡的是補充說明（例如「（隨學校放假調整）」），先拿掉
  const clean = hours.replace(/（[^）]*）|\([^)]*\)/g, '')
  // 用「；」或「，」切成好幾段，每段是「哪幾天 + 時段」，後面的段落會蓋掉前面的
  const segments = clean.split(/[；;，,](?=\s*(?:週|每日))|；|;/)
  let understood = false
  segments.forEach((seg) => {
    const s = seg.trim()
    if (!s) return
    // 第一個數字之前是「哪幾天」，後面是時段
    const firstDigit = s.search(/\d/)
    const dayText = firstDigit === -1 ? s : s.slice(0, firstDigit)
    const days = parseDays(dayText.replace(/公休|休息/g, '').trim())
    if (/公休|休息/.test(s) && firstDigit === -1) {
      days.forEach((d) => (week[d] = []))
      understood = true
      return
    }
    const times = parseTimes(s)
    if (times.length > 0) {
      days.forEach((d) => (week[d] = times))
      understood = true
    }
  })
  return understood ? week : null
}

// 分鐘數 → 「20:30」；超過 24 小時的（過半夜）顯示成「隔天 03:00」
export function formatMinutes(min) {
  if (min === 24 * 60) return '24:00' // 開到半夜 12 點
  const nextDay = min >= 24 * 60
  const m = min % (24 * 60)
  const text = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  return nextDay ? `隔天 ${text}` : text
}

// 某家店在 date 這個時間有沒有開
// 回傳 { open: true, closesAt: 分鐘數（以今天 0 點起算） } 或 { open: false }；沒資料回傳 null
export function openStatus(hours, date = new Date()) {
  const week = parseHours(hours)
  if (!week) return null
  const clock = taipeiClock(date)
  const today = toWeekIndex(clock.day)
  const yesterday = (today + 6) % 7
  const now = clock.minutes

  // 今天的時段
  for (const [start, end] of week[today]) {
    if (now >= start && now < end) return { open: true, closesAt: end }
  }
  // 昨天開到半夜之後的時段（例如昨天 11:30 開到今天 03:00）
  for (const [, end] of week[yesterday]) {
    if (end > 24 * 60 && now + 24 * 60 < end) return { open: true, closesAt: end - 24 * 60 }
  }
  return { open: false }
}
