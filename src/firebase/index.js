import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'
import { firebaseConfig } from './config'

// 啟動 Firebase
const app = initializeApp(firebaseConfig)

export const auth = getAuth(app) // 帳號登入
// 資料庫（收藏、評論、打卡、揪團）
// persistentLocalCache：把讀過的資料存在瀏覽器裡，沒網路時也能看到上次的資料（PWA 離線用）
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})

const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' }) // 每次都讓使用者選帳號

// 跳出 Google 登入視窗
export function loginWithGoogle() {
  return signInWithPopup(auth, provider)
}

export function logout() {
  return signOut(auth)
}

// 把 Firebase 的錯誤代碼翻成看得懂的中文（幫助使用者辨識錯誤並恢復）
export function loginErrorMessage(error) {
  switch (error?.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '' // 使用者自己關掉視窗，不算錯誤
    case 'auth/popup-blocked':
      return '登入視窗被瀏覽器擋住了，請允許彈出視窗後再試一次'
    case 'auth/network-request-failed':
      return '網路連線有問題，請確認網路後再試一次'
    case 'auth/unauthorized-domain':
      return '這個網址還沒加入 Firebase 的授權網域'
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      return 'Firebase 設定還沒填好（src/firebase/config.js）'
    default:
      return '登入失敗，請稍後再試'
  }
}
