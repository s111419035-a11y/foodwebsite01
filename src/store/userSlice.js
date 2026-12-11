import { createSlice } from '@reduxjs/toolkit'

// 登入者資料：由 useAuthListener 從 Firebase 同步進來
const userSlice = createSlice({
  name: 'user',
  initialState: {
    current: null, // { uid, name, email, photo } 或 null（未登入）
    ready: false, // Firebase 是否已經確認過登入狀態（避免畫面先閃一下「未登入」）
  },
  reducers: {
    setUser(state, action) {
      state.current = action.payload
      state.ready = true
    },
    clearUser(state) {
      state.current = null
      state.ready = true
    },
  },
})

export const { setUser, clearUser } = userSlice.actions
export default userSlice.reducer
