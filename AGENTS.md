# AGENTS.md — CivicRecord v0.3

## 專案目標
建立 CivicRecord（新莊區政績紀錄），現階段僅服務新北市新莊區。首頁以政治人物為核心，提供學經歷、公職任期、地方政績、里別、地圖及時間瀏覽。初期由個人維護，目前收錄四位第五屆市議員當選人（兩位連任、兩位新任）及兩位現任立法委員（見 docs/initial-politicians.md）；不得將政黨限制寫死於程式。

## 開發規則
- 使用 Astro SSG、TypeScript strict、Tailwind CSS、原生 Astro Components 與 Vanilla TypeScript；pnpm 管理依賴。
- 使用 Astro Content Collections、Zod、Markdown/YAML、JSON、GeoJSON；Leaflet 地圖、Fuse.js 搜尋。
- 不新增後端、資料庫、登入、CMS 或 React/Vue 等框架，除非使用者另行核准。
- 支援 GitHub Pages repository base path 及未來自訂網域，不寫死根目錄資源路徑。
- 程式識別字使用英文，UI 與文件使用台灣繁體中文。Mobile First、RWD、Light/Dark/System。
- 禁止卡片頂部及側邊裝飾性色條；政黨色僅供識別。避免漸層、玻璃擬態、過度陰影與無意義統計。
- 不捏造人物、政績、日期、來源或座標；測試資料須與正式內容隔離。來源選填，缺少時明示；草稿不得進入任何公開產物或搜尋索引。
- 政績為單一資料來源，可關聯多人物、多里；不得複製同一事件以增加個人紀錄。參與角色與實際執行者應清楚區分。
- 公職狀態以 Asia/Taipei 瀏覽日期及任期推導，支援現任、候任、無現任公職紀錄；不儲存手動 Boolean。候任須有已確認當選或任命的未開始任期；現任優先，缺少紀錄不等同沒有公職。
- 先讀 docs/requirements.md、docs/architecture.md、docs/data-schema.md、docs/design-guidelines.md、docs/editorial-policy.md、docs/roadmap.md、docs/initial-politicians.md；規格衝突或重大架構變更先向使用者確認。
- 每次修改執行相關驗證與測試；初始化後建立 pnpm check、pnpm test、pnpm build 及 CI。未實作的指令不得假稱已執行。
- 不自行建立遠端 repo、推送、部署或發布真實內容，除非獲得授權。

## 人物與圖片規範
- 首批人物 ID 及順序固定依 docs/initial-politicians.md；ID 一旦發布不得任意變更。
- 人物照片存放 `public/images/politicians/<id>.webp`；使用者可提供 JPG/PNG 原檔，再經確認裁切轉檔。政績圖片存放 `public/images/achievements/<id>/`。
- 使用者已確認翁震州的照片均已獲授權，後續處理其照片不需再次詢問授權；仍應記錄已知的圖片來源與授權資訊。
- 不存在的照片或社群連結不得產生失效 URL；僅顯示實際有效的連結，含 Threads。
- 建置人物資料前應查核官方選舉結果、任期、學經歷、公開服務處及社群帳號；未知欄位保留空值。不得以預定任期冒充已就任的事實。

## 地理範圍與命名
- 品牌 CivicRecord；repo、本機目錄及 package name 建議 civic-record（實際 repo 名稱由使用者確認）。
- 首頁 `/` 直接顯示新莊政治人物；不增加行政區選擇入口。
- `src/config/site.ts` 統一設定品牌、語系、時區及預設區域 new-taipei / xinzhuang。行政區識別採資料設定，不在共用元件與核心邏輯寫死新莊。
- 資料模型保留縣市、行政區、里及跨區關聯；只建立新莊實際資料。未經要求不得開發多區切換、跨區搜尋、行政區首頁或匯入其他區域圖資。遵守 YAGNI。

## 開工流程
- 先檢查現有目錄、Git 狀態及全部規格，確認相容的套件版本；保留既有檔案及使用者變更。
- 依 roadmap 初始化本機專案並分階段實作；一般可逆的工程決策自行處理並記錄，僅重大規格衝突或需授權事項詢問。
- 優先完成可本機執行的 MVP；使用隔離的測試資料，不以虛構資料冒充正式人物。
- 每階段回報完成項目、驗證結果及未完成事項；未取得部署授權不推送或公開發布。
