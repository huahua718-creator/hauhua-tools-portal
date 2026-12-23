# 華爸的數位工具｜像素校園入口網 (Pixel Campus)

由「華爸，一位物理老師」開發的免費教學、班務與校園行政數位工具入口網站，結合 Three.js 3D 像素校園互動探索、LINE LIFF 雙模同步與 Google Apps Script (GAS) 輕量後端。

## 線上網址
- 正式入口網：https://huabamagic.com/
- 網站地圖：https://huabamagic.com/sitemap.xml
- 爬蟲設定：https://huabamagic.com/robots.txt

## 專案架構
- `index.html`：主入口頁（Three.js 3D 像素校園＋視窗外省電暫停、快速入口、我的常用釘選、搜尋、點名簿、許願池與 LINE LIFF 整合）。
- `projects-data.js`：獨立維護的工具清單（`CUSTOM_PROJECTS`）與最近更新日誌（`CAMPUS_UPDATES`），日後上架新工具只需編輯此檔。
- `portal-core.js`：前端安全消毒、按讚／許願狀態機、常用釘選、記憶瀏覽模式、匿名點擊量測與訪客隱私核心模組。
- `favicon.svg` / `manifest.json` / `og-image.jpg` / `robots.txt` / `sitemap.xml`：PWA、SEO 與社群分享靜態資產。
- `tests/portal-core.test.js`：Node 內建測試套件（`npm test`），涵蓋 XSS、帳號隔離、失敗回滾、重試冪等與隱私預設驗收。
- **GAS 後端**：部署於 `LineBot_華爸的數位魔法`（Apps Script ID：`1t1kgESC2Sz4h1-tbvjM9BgWhl68QJYlsreCkR-uB-_dG3PkgChPkr5lM`），提供許願池、按讚統計、鐘聲與在線訪客同步 API。

## 安全與隱私政策
1. **匿名與登入分級**：一般瀏覽器與匿名訪客可自由許願與按讚（受後端速率限制保護）；「LINE 許願完工通知」與「跨裝置按讚同步」需真實 LINE LIFF 登入，並由 GAS 後端向 LINE OAuth2 API 驗證 `idToken` / `accessToken`。
2. **按讚限制與隔離**：每個已驗證 LINE 帳號對單一專案限讚 1 次（後端唯一鍵＋冪等去重）；前端快取依使用者身分隔離，切換帳號不混用。
3. **線上訪客預設匿名**：在 LINE 內進入預設以「校園夥伴」匿名逛校園，不公開個人名稱與頭像；使用者可點擊右上角開關主動切換公開顯示。
4. **資料最小化與保留期限**：在線座標與心跳僅暫存於 GAS 短期快取（10 分鐘無活動自動過期），對外同步一律使用雜湊後之訪客 ID，不暴露原始 LINE `userId`；後端另提供 `cleanupExpiredVisitorRecords_` 定期清理與使用者自助清除 API（`deleteMyVisitorData`、`cancelWishNotify`）。

## 開發與測試
```bash
# 執行自動化驗收測試（需 Node.js 18+）
npm test
```

## 部署方式
- **前端（Vercel 純靜態部署）**：無需建置步驟或 `vercel.json`，直接由專案根目錄執行 `vercel deploy --prod`。`.vercelignore` 會自動排除 `tests/` 與 `README.md`。
- **GAS 後端**：於 `LineBot_華爸的數位魔法/AppsScript` 目錄執行 `clasp push`，並於 Apps Script 管理介面（或 `clasp deploy`）發布新版 Web App 部署使其生效。
