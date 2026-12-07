# 資料 Schema 草案 v0.3

以下為初始欄位合約，實作時以 Zod 定義並補測試；未確認欄位可在不破壞需求下調整。

## Politician（每人一個 MD）
- 必填：id（穩定的 ASCII 姓名拼音 slug）、name；sortOrder 為建議排序欄位。
- 選填：portrait、partyId、primaryColor、terms[]、education[]、experience[]、serviceOffices[]、links、sources[]、draft（預設 false）；本文為簡介。
- primaryColor：人物主色，採六位 HEX（`#RRGGBB`），例如 `"#E11D48"`。未設定、null 或空字串皆使用街道地圖原有預設亮綠色；不與政黨色綁定，也不改變政績狀態色。共同政績在總覽及詳細地圖以不同參與人物主色分割單一圓形點位，篩選人物時依選中人物顯色；人物個人地圖與服務處點位使用該人物主色。
- terms：id、position、organization、constituency、partyId、startDate、endDate；日期不明需明示，null 不自動視為無限任期。可加 appointmentConfirmed（已確認當選或任命，須可追溯；預設 false），供候任判斷。現任優先於候任。
- education：school、department、degree、graduationYear；只有 school 必填。
- experience：title（必填）、organization、startDate、endDate；可僅記年份。
- serviceOffices：name、address、phone、openingHours、location；僅公開服務資訊。

- links：website、facebook、instagram、threads、youtube、line，皆選填；未知為 null，不猜測網址。
- portrait：選填相對於 public 的資源路徑；人物照片授權及署名另外保留。

## Achievement（每項一個 MD）
- 必填：id、title、politicians[]（至少一位）、status；本文為簡述。
- 選填：category、scope、villages[]、location、milestones[]、sources[]、images[]、createdAt、updatedAt、draft（預設 false）。
- politicians：id、roles[]；roles 如 proposal、coordination、supervision、budget_support、execution、advocacy；無證據不擅填。
- executors[]：name、role、sources[]（選填），另行記錄實際執行單位，與政治人物參與角色分開。
- status 初步 enum：proposed、assessment、planning、approved、in_progress、completed、paused、cancelled、unknown。
- scope：villages、district、city、national、unspecified。非新莊專屬事項須具新莊關聯。
- location：GeoJSON Point（經度、緯度）；預留 LineString/Polygon，初期不要求 UI 支援。缺少座標不使用假點。
- milestones：date（可未知）、title、status、sources[]（選填）。事件日期與網站更新日期分離；部分日期保留精度，不虛構月日。
- sources：type、title、url（可選）、publishedDate（可選）、accessedDate（可選，保留供內部查閱與維護，前端不顯示）。
- images：path、alt、credit、license、kind（一般、before、after）；圖片可空。

## Village / Party
JSON 集中管理里別 id、name、officialCode 及政黨 id、name、color。里界 GeoJSON 以官方代碼關聯。圖資版本需紀錄。

## Validation
Error：格式錯誤、重複 ID、失效關聯、不合法座標、公開內容引用草稿。Warning：缺少來源、分類、影響範圍或事件日期。無圖片/座標不是錯誤。公開資料與草稿的驗證規則需有測試。

## 地理識別與關聯
- City：id、name、officialCode（可選）；District：id、cityId、name、officialCode（可選）；Village 增加 districtId，里 ID 全站唯一。行政區 ID 若有同名，須確保全站唯一或使用縣市與區複合鍵。
- Politician 增加 districtIds[]（服務／收錄關聯，非公職任期的替代）；任期可另有 districtIds[]，服務處可有 districtId。
- Achievement 增加 districtIds[]、cityIds[]（按影響範圍選填）；里別須與行政區相容。市級或全國事項不必捏造里別或座標，須與目前新莊收錄範圍相關。
- 驗證地理外鍵、重複 ID 及里區一致性；只建立新莊所需資料，不導入全台灣資料。
