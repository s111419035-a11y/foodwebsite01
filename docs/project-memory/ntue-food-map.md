# ntue-food-map
國立臺北教育大學周邊美食地圖網站專案

> 從 Claude 專案「國北教美食地圖網站」的專案記憶複製而來（2026-12-09）。部分內容是期中時期的紀錄，與目前程式不同時以 CLAUDE.md 和 `src/` 為準。

- Food map site for restaurants/drinks near 國立臺北教育大學, short intro per shop.
- Zones: 118巷, 學校對面 (311巷), 學餐 (incl. 學校右邊: 好食早餐, 豚太郎, 樂野, 香葉泰式料理), plus 科技大樓站周邊 (16 shops on 和平東路二段 9 and 復興南路二段 7).
- Google-Maps-like map, category buttons 餐廳/飲料/甜點小吃 show icons; shop positions should match real Google Maps layout. 311巷 shops are on the right-hand vertical street, far from 復興南路.
- Address list for 46 shops supplied (118巷 20, 311巷 15 incl. 梧貳歐姆蛋包飯 311巷7號, 學餐 11 mostly 和平東路二段134號). Extra 311巷 shops added: 蛋餅俱樂部, 回溫豆花飲品, 巧房餡餅, 盛味豐炭烤燒餅 (66 shops; 41 restaurants, 11 drinks, 14 snacks/desserts).
- Random pick: first a crystal ball, later replaced by 天使豬 and 惡魔豬: devil scrolls phone, angel asks what to eat, devil says 不知道, cartoon dust-cloud fight, both slightly hurt, then 聖廚 appears and the answer pops out. Asks meal / drink / snack first.
- 詳細資訊 button scrolls to details only when pressed; shop list groups fold with a triangle, all folded by default; 詳細資訊 shows details without unfolding.
- Google Maps details (address, hours, price, rating, feature) filled for 14 shops on 311巷 and 臥龍街; rest filled in batches of ~10 pasted by Daniel from another tool (118巷 batch 1 done). Closed shops removed (e.g. 燒肉便當).
- Daniel shared a numbered map of 97 shops; add missing shops "以那張圖為準"; complained positions had shifted.
- Style: Canva "Foodie Club" template (yellow/black, rounded cards, hero with pill buttons, numbered steps, footer). Pins: gray restaurants, brown drinks, yellow snacks; white areas cream (米白).
- Midterm: 前端工程設計與開發 course, 2-person group, due 2026/11/6. Live at https://s111419035-a11y.github.io/foodwebsite/ ; later repo foodwebsite01 (https://s111419035-a11y.github.io/foodwebsite01/). Submission needs code link, web link, PPT, cover image, tech used. Voting via Firebase (anonymous auth + Firestore), project id foodmap-d50e3.
- Final (期末) for 前端工程設計進階: rewrite from scratch reusing shop data, React + Vite, CSS Modules, React-Router ≥4 pages, Redux, react-query, competitor analysis. 5 pages: 首頁 / 美食地圖 / 吃什麼？ / 揪團 / Foodprint (personal page, food+footprint). Firebase Google login for favorites, reviews, star ratings, eaten check-ins, personalized random pick. 揪團: comments, organizer can cancel, deleted 30 min after meet time. Map shows real positions on the site's own styled map; Google Maps only on click. Code lives in C:\Users\ASUS\Desktop\food-map (Windows, Node.js, VS Code). Teammate takes assigned tasks to Gemini.
- History: earlier repo https://github.com/s111419035-a11y/foodwebsite (superseded 2026-12-07).
