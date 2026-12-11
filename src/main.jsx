import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { store } from './store'
import App from './App'
import './styles/global.css'

// react-query：管理「從後台（Firebase）拿來的資料」
const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Redux：管理整個網站共用的前端狀態（登入者、篩選條件） */}
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {/* HashRouter：網址長這樣 /#/map，放到 GitHub Pages 重新整理也不會 404 */}
        <HashRouter>
          <App />
        </HashRouter>
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>,
)
