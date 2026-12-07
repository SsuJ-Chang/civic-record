# 內容新增與里界匯入流程

## 人物主色

在 `src/content/politicians/<id>.md` 的 JSON frontmatter 修改 `"primaryColor": "#E11D48"`（六位 HEX，須含 # 並以引號包住）。保留 `"primaryColor": null` 或移除欄位即使用預設綠色 #22C55E；不必逐筆修改政績。

## 政績

每一筆實際事件建立一份 Markdown，所有參與人物共用該紀錄。下面的範例只說明格式，不能直接複製至正式資料目錄，須換成已蒐集的實際內容與關聯 ID。測試資料留在 tests。

```yaml
---
id: example-event
title: '範例標題（非正式紀錄）'
politicians:
  - id: wu-yi-xuan
    roles: []
status: unknown
scope: unspecified
draft: true
---
待查證內容。
```

不要用假座標、不明日期或未確認的參與角色填補空值。公職任期日期須引用來源；日期欄位請用引號包住 YYYY-MM-DD（如 '2026-12-25'），不要讓 YAML 自動轉型。政治人物自行發布的訊息須於資料檔記錄來源性質；政績來源標題不需附加社群平台名稱，前端僅顯示標題與連結。圖片檔案僅使用有合法授權者，並提供 credit、license、alt。草稿專用資源不得存放在 public。

政績詳細頁支援 Markdown。中文粗體標籤若以標點符號結尾，結束的 `**` 與後續文字之間請加半形空格，例如 `**目前進度：** 依議員回報`，避免 Markdown 將星號顯示成一般文字。列表摘要則使用純文字。

## 里界

1. 從政府開放資料下載資料並確認版本、授權及來源 URL。
2. 使用 QGIS 等工具將 SHP 轉為 EPSG:4326（WGS84）的 GeoJSON，保留原行政區、里名及里代碼欄位。
3. 在專案根目錄使用：

```powershell
pnpm import:villages <GeoJSON路徑> <來源URL> <圖資版本> <授權名稱> [提供機關]
```

匯入工具只留下預設行政區，依已查核的里名建立關聯，驗證里界筆數、官方代碼及經緯度後寫入 `public/geo/`，並更新里資料與圖資 metadata。新莊目前採[國土測繪中心村里界圖](https://data.gov.tw/dataset/7438) 2026-11-26 版，84 里全部相符；圖資版本、授權、原檔下載網址及 SHA-256 記錄於 `src/data/villages/new-taipei/xinzhuang.metadata.json`。本次保留原始 TWD97[2020] 經緯度，依 EPSG:3830 的近似等同方式供一般 WGS84 網頁地圖瀏覽，非測量用途。原始全國 ZIP 不納入專案。

4. 執行 `pnpm check`、`pnpm test` 及 `pnpm build`，確認地圖與里別頁。每次更新 metadata 的圖資版本與來源細節。
