# CivicRecord

新莊區政績紀錄｜專案規格 v0.3

以新北市新莊區為唯一現階段收錄範圍的靜態地方政治資訊網站。首頁以人物為主，支援學經歷、任期、政績、里別、地圖與時間瀏覽。跨區只預留資料結構。

## 本機開發

需要 Node.js 22.12 以上及 pnpm 9.9.0。

```powershell
pnpm install
pnpm dev
```

瀏覽終端機顯示的本機網址（預設 http://localhost:4321/）。

## 驗證

```powershell
pnpm check
pnpm test
pnpm smoke
pnpm build
pnpm preview
```

`pnpm smoke` 使用 Node.js 內建測試工具，不需要安裝套件；其範圍不等同完整型別檢查與網站建置。

測試 GitHub Pages repository base path：

```powershell
$env:BASE_PATH = '/civic-record/'
pnpm build
pnpm preview
Remove-Item Env:BASE_PATH
```

自訂網域時使用 `BASE_PATH=/`，正式網址透過 `SITE_URL` 設定。

## GitHub Pages 與 CI/CD

已準備 `.github/workflows/ci.yml`。每次 push、對 `main` 發出 Pull Request 或手動執行時，會安裝 lockfile 鎖定的依賴、執行型別與資料檢查、單元測試、smoke 測試及建置。只有 `main` 的 push 或手動執行且所有檢查、建置通過後，才會部署 `dist/` 至 GitHub Pages。正式網址及 base path 由 Pages 設定取得。

首次上架：

1. 在 GitHub 建立空的 `civic-record` repository；不要預先建立 README 或其他初始檔案。
2. 確認原始碼、公開圖片與資料的發布授權。`assets/originals/`、`node_modules/`、`.env`、`dist/` 等本機檔案不會提交。
3. 在本機專案根目錄執行（將 `YOUR_USERNAME` 換成你的 GitHub 帳號）：

   ```powershell
   git init -b main
   git status --short
   git add .
   git diff --cached --stat
   git commit -m "Initial commit: CivicRecord"
   git remote add origin https://github.com/YOUR_USERNAME/civic-record.git
   git push -u origin main
   ```

4. 到 repository 的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**，無須另外建立 workflow 或 `gh-pages` 分支。
5. 如首次 push 時 Pages 尚未啟用，部署流程可能會失敗；啟用後到 **Actions → CI/CD · GitHub Pages → Run workflow**，選擇 `main` 重新執行。
6. 所有工作通過後，從 **Settings → Pages** 或部署工作連結瀏覽網站，預設網址為 `https://YOUR_USERNAME.github.io/civic-record/`。

之後只需更新資料或程式、commit 並 push 至 `main`，即可自動更新網站。其他分支／Pull Request 僅執行驗證及建置，不發布。GitHub Free 可用公開 repository 部署 Pages；私人 repository 須支援 Pages 的付費方案。

## 內容

- 人物：`src/content/politicians/<id>.md`
- 政績：`src/content/achievements/<id>.md`
- 里名及行政區資料：`src/data/`
- 網站設定（品牌、Email、底圖）：`src/config/site.ts`
- 圖片：`public/images/`（須確認署名及授權）。

先閱讀 `AGENTS.md`、`docs/data-schema.md` 及 `docs/editorial-policy.md`。目前已加入四位市議員當選人及兩位立法委員的查核資料與新莊 84 里名單；沒有添加虛構政績。網站實際建置狀態及尚待確認事項見 `docs/development-status.md`。

建議 repo 名稱：civic-record。街道底圖採內政部國土測繪中心臺灣通用電子地圖；新莊 84 里界已匯入國土測繪中心 2026-11-26 版官方圖資，存放於 `public/geo/new-taipei/xinzhuang.geojson`。正式部署、勘誤 Email 及照片公開使用權仍待確認。
