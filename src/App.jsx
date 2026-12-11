import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Home from './pages/Home/Home'
import MapPage from './pages/MapPage/MapPage'
import Random from './pages/Random/Random'
import Together from './pages/Together/Together'
import Foodprint from './pages/Foodprint/Foodprint'

// 五個頁面的網址都在這裡設定（React-Router-Dom）
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="map" element={<MapPage />} />
        <Route path="random" element={<Random />} />
        <Route path="together" element={<Together />} />
        <Route path="me" element={<Foodprint />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
