import { configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice'
import filterReducer from './filterSlice'

// Redux store：整個網站共用的狀態都放這裡
export const store = configureStore({
  reducer: {
    user: userReducer, // 誰登入了
    filter: filterReducer, // 地圖現在選的分類與區域
  },
})
