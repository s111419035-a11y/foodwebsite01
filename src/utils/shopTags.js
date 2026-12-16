// 學生專屬標籤：從店家資料自動算出來，不用一家一家手動標
// test(shop, now)：這家店有沒有這個標籤
import { parseHours, openStatus } from './openHours'

// 這家店一週裡最晚營業到幾點（分鐘數），沒有資料回傳 0
function latestClose(shop) {
  const week = parseHours(shop.hours)
  if (!week) return 0
  return Math.max(0, ...week.flat().map(([, end]) => end))
}

// 這家店一週裡最早幾點開（分鐘數），沒有資料回傳很大的數
function earliestOpen(shop) {
  const week = parseHours(shop.hours)
  if (!week) return Infinity
  return Math.min(Infinity, ...week.flat().map(([start]) => start))
}

export const shopTags = [
  {
    id: 'openNow',
    name: '現在有開',
    test: (shop, now) => openStatus(shop.hours, now)?.open === true,
  },
  {
    id: 'cheap',
    name: '200 元有找',
    // 價格寫「NT$1–200」的店：一餐 200 元以內
    test: (shop) => shop.price?.startsWith('NT$1–200') ?? false,
  },
  {
    id: 'studentFav',
    name: '學生最愛',
    // 店家介紹裡提到學生的，代表很多學生在吃
    test: (shop) => shop.desc?.includes('學生') ?? false,
  },
  {
    id: 'topRated',
    name: '4.5 星以上',
    test: (shop) => (shop.rating ?? 0) >= 4.5,
  },
  {
    id: 'breakfast',
    name: '早八救星',
    // 早上 8 點半以前就開門，趕早八可以先買
    test: (shop) => earliestOpen(shop) <= 8 * 60 + 30,
  },
  {
    id: 'lateNight',
    name: '宵夜',
    // 有幾天開到晚上 10 點以後
    test: (shop) => latestClose(shop) >= 22 * 60,
  },
]

// 卡片上不重複顯示的標籤：「現在有開」由營業標籤顯示、「200 元有找」卡片上已經有價格
const hiddenOnCard = ['openNow', 'cheap']

// 某家店有哪些標籤（給店家卡片顯示用）
export function tagsOf(shop) {
  return shopTags.filter((tag) => !hiddenOnCard.includes(tag.id) && tag.test(shop)).map((tag) => tag.name)
}

// 店家是否符合所有選取的標籤（全部都要符合）
export function matchTags(shop, tagIds, now = new Date()) {
  return tagIds.every((id) => shopTags.find((tag) => tag.id === id)?.test(shop, now))
}
