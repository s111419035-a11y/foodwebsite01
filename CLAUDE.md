# 北教大美食地圖（Foodprint）— 專案說明

國立臺北教育大學周邊的美食地圖網站，「前端工程設計進階」期末專題（二人一組）。
期中是單頁的 HTML/CSS/JS 版本，期末用 React 重寫成五頁的動態網站。

企劃書（Claude Doc）：https://claude.ai/artifact/1wjuMaPvcoCVfVm9dEYX3n
期中網站：https://s111419035-a11y.github.io/foodwebsite01/（原始碼在 `C:\Users\ASUS\Desktop\ntue-food-map-site`）

## 參考資料（docs/）

從 Claude 專案「國北教美食地圖網站」複製來的原始資料，需要查店家簡介時先讀：
- `docs/店家資訊.md`：店家介紹整理
- `docs/學校對面店家資訊.md`：學校對面區域的店家介紹
- `docs/project-memory/ntue-food-map.md`：Claude 專案的記憶（期中到期末的需求與使用者偏好紀錄）

這些是早期用其他工具查來的文字，與 `src/data/shops.js` 有出入時以 `shops.js` 為準。

## 與使用者協作的方式

- 使用者是大二學生，會一點 HTML/CSS，React 是新學的。寫程式時用繁體中文註解，並在回覆中簡短說明每個部分在做什麼，讓他報告時講得出來。
- 環境：Windows、VS Code、PowerShell。PowerShell 擋了 `npm.ps1`，所以指令要打 `npm.cmd install`、`npm.cmd run dev`、`npm.cmd run build`。
- 改完程式請使用者在瀏覽器（localhost:5173）確認，有錯誤請他貼訊息。

## 課程要求（期末報告說明）

基本技術（全部要做到）：
1. 用 Vite 建立專案
2. 依上課範例的檔案結構，使用 CSS Module 元件化（上課範例的結構還沒拿到，拿到後要對齊）
3. 動態網頁（記錄操作或由後台取得資料）
4. RWD（至少 Mobile / Desktop 兩種版型）
5. React-Router-Dom 至少四個 pages 的 url
6. 任何動畫
7. useState 與 Redux 管理前端狀態
8. react-query 管理後端狀態
9. Git 管理版本

加分：帳號管理、PWA 離線、手機 App 操作 UI、登入後個人化 UI、Framer Motion layout animation。

設計要求：字級、字型、色相各不超過三種；注意十大易用性原則。
企劃書需含：專案背景、困難與需求、解決方式、目標對象、使用情境、競品分析（2~3 個）、sitemap、首頁 wireframe、設計元素、未來規劃。

## 已確定的決策

- **五個頁面**（HashRouter，網址為 `/#/...`，GitHub Pages 重新整理不會 404）：
  - `/` 首頁：Hero、四個區域入口、校內人氣排行、抽店入口
  - `/map` 美食地圖：分類／區域篩選、地圖、店家清單與詳細資訊、留言與星等評分
  - `/random` 吃什麼？：選類別 → 天使豬與惡魔豬吵架打成一團煙塵 → 聖廚公布結果；登入後可排除店家或只抽收藏
  - `/together` 揪團：進行中的揪團、發起揪團、加入、留言討論。發起人可取消；集合時間過了 **30 分鐘** 才刪除
  - `/me` Foodprint 美食足跡（需登入）：收藏、打卡紀錄、地圖解鎖進度、我的評論與揪團
- **登入**：Firebase Authentication 的 Google 登入。Firebase 專案為期中用過的 `foodmap-d50e3`。
- **資料庫**：Firestore（收藏、評論、打卡、揪團），讀寫用 react-query。
- **地圖**：Leaflet + react-leaflet，底圖用 OpenStreetMap 官方圖磚（不需金鑰；CARTO 後來要 API 金鑰所以換掉），用 CSS filter 調成米白色。店家用真實座標；只有按「在 Google Maps 開啟」才跳轉 Google（用店名＋地址組搜尋網址，不用 API 金鑰）。不串 Google Maps API。
- **期中的使用者偏好**：地圖上點圖釘只跳小視窗，按「詳細資訊」才捲到清單卡片，不要自動捲動。
- 手機版用底部 tab 導覽（首頁｜地圖｜抽店｜揪團｜Foodprint），桌機用上方導覽列。

## 設計規範（`src/styles/global.css`）

- 色彩：蛋黃 `#FFC83D`（主色）、咖啡棕 `#8B5E3C`（輔色）、豬豬粉 `#F4A3A8`（強調）；中性色墨黑 `#222`、米白 `#FFF8E7`（頁面背景）、灰 `#9A9A9A`
- 地圖圖釘：正餐灰、飲料棕、甜點小吃黃
- 字型：Huninn（標題、按鈕、角色對話）、Noto Sans TC（內文）
- 字級：大標 32/24、中標 20/18、內文 16/15（桌機/手機），斷點 768px
- 風格參考 Canva「Foodie Club」模板：黃黑配色、圓角卡片、膠囊按鈕

## 檔案結構

```
src/
  main.jsx               Redux Provider、QueryClientProvider、HashRouter
  App.jsx                五個路由
  styles/global.css      CSS 變數（色彩、字型、字級、間距）
  store/                 Redux：userSlice（登入者、ready）、filterSlice（category、area）
  firebase/              config.js（待填）、index.js（auth、db、loginWithGoogle、logout、錯誤訊息）
  hooks/useAuthListener.js  監聽 Firebase 登入狀態，同步到 Redux（在 Layout 呼叫）
  data/shops.js          111 家店家資料
  data/navItems.js       五個頁面的導覽設定
  utils/mapHelpers.js    spreadShops（同位置的店排成一圈）、googleMapsUrl
  components/            Layout、NavBar、BottomTab、Icon、FilterBar、ShopMap、ShopCard、LoginButton、UserMenu
  pages/                 Home、MapPage、Random、Together、Foodprint
```

每個元件和頁面都是 `Xxx.jsx` + `Xxx.module.css` 放在同名資料夾。

## 店家資料（`src/data/shops.js`）

- 由期中 `js/data.js` 轉換而來，資料來源是 Google 地圖（使用者用另一個工具查好貼過來）。
- 欄位：`id`（s001…s113，不連號，刪掉的店不重編）、`name`、`shortName`、`area`、`spot`、`category`、`type`、`desc`、`price`、`rating`、`hours`、`address`、`lat`、`lng`、`note`
- `area`：`lane118` 118巷｜`opposite` 學校對面｜`cafeteria` 學餐｜`techStation` 科技大樓站
- `category`：`meal` 正餐｜`drink` 飲料｜`snack` 甜點小吃
- 111 家全部有座標。學餐裡的 7 家共用同一個座標（Google「學生餐廳」位置），地圖上由 `spreadShops` 錯開。
- 已刪除（Google 查無）：s013 星葳室、s053 雪球咖啡。關門或查無的店一律從地圖移除。
- s086「樂食堂」（臥龍街11號日式餐廳，期中曾記為「樂野」）與 s113「LEEYE 樂野」（和平東路三段4號咖啡廳）是不同店家。
- 學校對面的 s063 米卡盒餐與學餐裡的 s079 米卡盒餐是兩家不同的分店。

## 目前進度（2026-12-14）

網站已上線：https://s111419035-a11y.github.io/foodwebsite01/（期中版在 `/midterm/`）。push 到 `react` 分支會由 `.github/workflows/deploy.yml` 自動建置部署。

已完成：
- 五個頁面、導覽列與底部 tab、換頁動畫、RWD
- Google 登入（Firebase foodmap-d50e3）
- 美食地圖：Leaflet、篩選、收藏、打卡、星等與評論
- 吃什麼？：先問類別與區域 → 天使豬惡魔豬吵架 → 聖廚公布；這間不要、只抽我的收藏
- 揪團：發起、加入／退出、取消、留言、集合時間過 30 分鐘自動刪除
- Foodprint：解鎖進度、收藏、打卡、我的評論
- 首頁：吉祥物動畫（`PigDuo`）、人氣排行（評論平均星等前五名）
- PWA（vite-plugin-pwa）、Firestore 離線快取、離線提示
- 下課倒數：抽店頁選「趕時間」→ 選還剩幾分鐘 → 只抽現在有開、來回走路＋吃完來得及的店，結果卡有倒數計時（`utils/openHours.js` 解析營業時間、`utils/walk.js` 算走路時間）
- 營業狀態標籤（`OpenBadge`）：地圖店家清單與抽店結果顯示營業中／快打烊／休息中

Firestore 資料結構與安全規則見 `firestore.rules`（改規則後要貼到 Firebase 主控台發布）。

- 學生專屬標籤（`utils/shopTags.js`）：現在有開、200 元有找、學生最愛、4.5 星以上、早八救星、宵夜，都從店家資料自動算；地圖可複選篩選，店家卡片顯示

## 分工（二人一組）

使用者負責首頁、美食地圖、吃什麼？、Foodprint 與整合。建議組員負責：豬豬角色與 Logo 插圖、實地拍店家照片、揪團頁程式、Firebase 後台設定、使用者測試、簡報講稿。組員也要用自己的 GitHub 帳號 commit。
