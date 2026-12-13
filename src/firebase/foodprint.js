import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  addDoc,
} from 'firebase/firestore'
import { db } from './index'

// Foodprint 的資料都放在 users/{uid} 底下，安全規則只讓本人讀寫
//   users/{uid}/favorites/{shopId}   收藏（文件 id 就是店家 id，同一家只會有一筆）
//   users/{uid}/checkins/{自動 id}    打卡（同一家可以打卡很多次）

// 讀取收藏：回傳店家 id 陣列，例如 ['s001', 's023']
export async function fetchFavorites(uid) {
  const snap = await getDocs(collection(db, 'users', uid, 'favorites'))
  return snap.docs.map((d) => d.id)
}

// 加入收藏
export function addFavorite(uid, shopId) {
  return setDoc(doc(db, 'users', uid, 'favorites', shopId), {
    shopId,
    createdAt: serverTimestamp(), // 用 Firebase 伺服器的時間，不怕使用者電腦時間不準
  })
}

// 取消收藏
export function removeFavorite(uid, shopId) {
  return deleteDoc(doc(db, 'users', uid, 'favorites', shopId))
}

// 讀取打卡紀錄：新的在前面
export async function fetchCheckins(uid) {
  const snap = await getDocs(collection(db, 'users', uid, 'checkins'))
  return snap.docs
    .map((d) => ({
      id: d.id,
      shopId: d.data().shopId,
      // Firestore 的時間要用 toDate() 轉成 JavaScript 的 Date
      date: d.data().createdAt?.toDate() ?? new Date(),
    }))
    .sort((a, b) => b.date - a.date)
}

// 新增一筆打卡
export function addCheckin(uid, shopId) {
  return addDoc(collection(db, 'users', uid, 'checkins'), {
    shopId,
    createdAt: serverTimestamp(),
  })
}
