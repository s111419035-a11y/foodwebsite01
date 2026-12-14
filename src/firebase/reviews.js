import { collection, collectionGroup, doc, getDocs, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from './index'

// 評論存兩份（用 batch 一次寫進去，要嘛都成功、要嘛都失敗）：
//   shops/{shopId}/reviews/{uid}    給店家卡片看（大家都能讀）
//   users/{uid}/myReviews/{shopId}  給自己的 Foodprint 頁看
//   （名字不能也叫 reviews，不然首頁排行用 collectionGroup('reviews') 會讀到別人的私人資料而被擋）
// 文件 id 用 uid，所以每個人對同一家店只有一則評論，再寫一次就是修改

// 讀某家店的所有評論：新的在前面
export async function fetchShopReviews(shopId) {
  const snap = await getDocs(collection(db, 'shops', shopId, 'reviews'))
  return snap.docs
    .map((d) => ({ ...d.data(), date: d.data().createdAt?.toDate() ?? new Date() }))
    .sort((a, b) => b.date - a.date)
}

// 讀所有店家的所有評論（首頁人氣排行用）
// collectionGroup：一次讀「每一個叫 reviews 的子集合」，就不用一家一家讀
export async function fetchAllReviews() {
  const snap = await getDocs(collectionGroup(db, 'reviews'))
  return snap.docs.map((d) => d.data())
}

// 讀我寫過的所有評論
export async function fetchMyReviews(uid) {
  const snap = await getDocs(collection(db, 'users', uid, 'myReviews'))
  return snap.docs
    .map((d) => ({ ...d.data(), date: d.data().createdAt?.toDate() ?? new Date() }))
    .sort((a, b) => b.date - a.date)
}

// 新增或修改評論
export function saveReview(user, shopId, rating, text) {
  const data = {
    uid: user.uid,
    name: user.name ?? '匿名',
    photo: user.photo ?? null,
    shopId,
    rating, // 1～5 顆星
    text, // 留言（最多 200 字）
    createdAt: serverTimestamp(),
  }
  const batch = writeBatch(db)
  batch.set(doc(db, 'shops', shopId, 'reviews', user.uid), data)
  batch.set(doc(db, 'users', user.uid, 'myReviews', shopId), data)
  return batch.commit()
}

// 刪除評論
export function deleteReview(uid, shopId) {
  const batch = writeBatch(db)
  batch.delete(doc(db, 'shops', shopId, 'reviews', uid))
  batch.delete(doc(db, 'users', uid, 'myReviews', shopId))
  return batch.commit()
}
