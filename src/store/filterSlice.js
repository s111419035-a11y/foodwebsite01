import { createSlice } from '@reduxjs/toolkit'

// 地圖篩選條件：首頁點「118巷」跳到地圖時，地圖頁也知道要篩選哪一區
const filterSlice = createSlice({
  name: 'filter',
  initialState: {
    category: 'all', // all | meal | drink | snack
    area: 'all', // all | lane118 | opposite | cafeteria | techStation
    tags: [], // 學生專屬標籤（可以選好幾個），id 見 utils/shopTags.js
  },
  reducers: {
    setCategory(state, action) {
      state.category = action.payload
    },
    setArea(state, action) {
      state.area = action.payload
    },
    // 點一下標籤：沒選就加進去，已經選了就拿掉
    toggleTag(state, action) {
      const id = action.payload
      state.tags = state.tags.includes(id) ? state.tags.filter((t) => t !== id) : [...state.tags, id]
    },
    resetFilter(state) {
      state.category = 'all'
      state.area = 'all'
      state.tags = []
    },
  },
})

export const { setCategory, setArea, toggleTag, resetFilter } = filterSlice.actions
export default filterSlice.reducer
