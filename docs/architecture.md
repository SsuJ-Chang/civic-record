# CivicRecord 技術架構 v0.3

Astro SSG + TypeScript strict + Tailwind CSS + Astro Components + Vanilla TypeScript。Content Collections 與 Zod 驗證；Leaflet、GeoJSON、Fuse.js；pnpm、GitHub Actions、GitHub Pages。

建議目錄：src/content/politicians、src/content/achievements、src/data、src/components、src/layouts、src/pages、src/lib、src/styles、public/geo、public/images、scripts、tests、.github/workflows。

Build Time 產生 HTML 與公開資料索引；瀏覽器執行篩選、搜尋、地圖與公職狀態。使用共用 URL helper 處理 base path。草稿與未公開人物不得流入公開索引、路由、地圖、靜態資源。公開政績不得引用草稿人物。

CI 應檢查型別、schema、跨資料關聯、重複 ID、測試與 build。街道底圖採內政部國土測繪中心臺灣通用電子地圖（EMAP，WMTS，GoogleMapsCompatible，最多 19 級）；瀏覽器依使用者可見範圍即時請求圖磚，不大量下載、預抓取或自行重新發行圖磚，並依服務條款顯示圖資來源。里界圖資來源、版本與授權另行紀錄。無底圖時仍可呈現本地里界、點位與列表。

時間以 Asia/Taipei 的日曆日期為準；任期精確日期採起訖日均包含。提前卸任更新實際結束日。任期不明不得推論現任；僅有已確認當選或任命的未開始任期才顯示候任，現任優先。姓名筆畫排序初期手動校驗 sortOrder（建議），不得作為曝光權重。

## 圖片目錄
人物：`public/images/politicians/<id>.webp`；政績：`public/images/achievements/<id>/cover.webp`、`before.webp`、`after.webp`、`01.webp` 等。全數選填，原始圖片可由使用者另行提供；不將未授權原圖納入公開產物。資源 URL 一律使用 base path helper。

## 單區實作、通用資料
`src/config/site.ts`：name = CivicRecord、subtitle = 新莊區政績紀錄、locale = zh-TW、timezone = Asia/Taipei、defaultRegion = { cityId: "new-taipei", districtId: "xinzhuang" }。
`src/data/cities.json`、`districts.json` 保存初始縣市與行政區；里別可依區域存放於 `src/data/villages/new-taipei/xinzhuang.json`，圖資於 `public/geo/new-taipei/xinzhuang.geojson`。實際 ID 與官方代碼分開保存。
首頁、地圖與里別瀏覽共用區域設定。現有 URL 不新增 districts 路由。維持人物及政績全站唯一 ID；未來擴區再實作介面與索引策略。
