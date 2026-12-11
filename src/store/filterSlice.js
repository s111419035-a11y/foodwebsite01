import { createSlice } from '@reduxjs/toolkit'

// 地圖篩選條件：首頁點「118巷」跳到地圖時，地圖頁也知道要篩選哪一區
const filterSlice = createSlice({
  name: 'filter',
  initialState: {
    category: 'all', // all | meal | drink | snack
    area: 'all', // all | lane118 | opposite | cafeteria | techStation
  },
  reducers: {
    setCategory(state, action) {
      state.category = action.payload
    },
    setArea(state, action) {
      state.area = action.payload
    },
    resetFilter(state) {
      state.category = 'all'
      state.area = 'all'
    },
  },
})

export const { setCategory, setArea, resetFilter } = filterSlice.actions
export default filterSlice.reducer
