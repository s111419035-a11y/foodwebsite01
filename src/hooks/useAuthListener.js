import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'
import { setUser, clearUser } from '../store/userSlice'

// 監聽登入狀態：登入、登出、重新整理頁面時，自動更新 Redux 裡的使用者
export default function useAuthListener() {
  const dispatch = useDispatch()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        dispatch(
          setUser({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName,
            email: firebaseUser.email,
            photo: firebaseUser.photoURL,
          }),
        )
      } else {
        dispatch(clearUser())
      }
    })
    return unsubscribe // 離開時停止監聽
  }, [dispatch])
}
