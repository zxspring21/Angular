# Trip.com 等級大型系統架構 — Angular 高級工程師 / 架構師技術清單

本文件對應 **2024–2026 年 Angular 18/19/20** 與企業級大型應用（如 Trip.com）的架構設計，涵蓋核心反應式、渲染優化、微前端、狀態管理、基礎設施與測試。每項技術都對應到「為何用、何時用、如何落進系統」。

---

## 1. 核心反應式架構 (Reactivity & Signals)

### 1.1 Signals 深入應用

- **用途**：UI 狀態、購物車、搜尋條件、價格區間等「單向資料流 + 衍生狀態」。
- **設計**：
  - 用 `signal()` 存原始狀態，`computed()` 做衍生（總價、篩選後列表、是否可結帳）。
  - 用 `effect()` 做「反應式副作用」（例如：搜尋關鍵字變化 → 打 API、寫 analytics），避免在 template 或多處手動訂閱。
- **Trip.com 情境**：航班/酒店搜尋條件（出發地、日期、人數）→ 用 signals 驅動查詢與篩選結果；購物車、比價結果用 computed 從底層資料算出。

### 1.2 Linked Signals (v19+)

- **用途**：當「選中項」依賴於「列表」時，列表變動要自動重置選中項，避免選到已不存在的項目。
- **設計**：`linkedSignal({ source: listSignal, computation: (list) => list[0] })`，或簡寫 `linkedSignal(() => list()[0])`；可再 `.set()` 覆寫使用者選擇。
- **Trip.com 情境**：可選航班列表變了（重新搜尋、篩選）→ 當前選中的航班用 linkedSignal 綁在列表上，列表變就自動重置或取第一個。

### 1.3 Resource API（httpResource，v19.2+ 實驗性）

- **用途**：以「資源」為單位的資料取得，回傳的是 signal（status / value / error），可與 `computed`、`effect`、`linkedSignal` 整合；內建請求取消與依賴更新。
- **設計**：`httpResource(() => \`/api/flights/${id()}\`)`，依 signal 變動自動重打；適合 GET、不適合 POST/PUT。
- **Trip.com 情境**：航班詳情、酒店詳情、用戶偏好等「依 id 或查詢參數取得單一資源」的頁面，用 httpResource 取代手動 subscribe + signal 更新。

### 1.4 Zoneless Angular（實驗性）

- **用途**：移除 Zone.js，改由 Signals 與 Resource 驅動變更偵測，縮小 bundle、改善堆疊追蹤與效能。
- **設計**：`provideExperimentalZonelessChangeDetection()`（或之後的穩定 API）；需確保非同步更新都透過 signal 或 resource 觸發，避免依賴 Zone 的「全域 run」。
- **Trip.com 情境**：高流量列表頁、地圖、即時價格用 Zoneless 可減少不必要的 CD 週期；可先在新功能或單一 route 試用再擴展。

### 1.5 RxJS 與 Signals 互操作

- **用途**：既有 Observable API（WebSocket、Router.events、表單）與 Signal 架構並存。
- **設計**：`toSignal(obs)` 把 Observable 轉成 read-only signal；`toObservable(signal)` 把 signal 轉成 Observable，供需要 stream 的 operator 使用。
- **程式範例**：
  - 在元件內取得 API 為 signal：`readonly list = toSignal(this.api.getList().pipe(catchError(() => of([]))), { initialValue: [] });`
  - 以 signal 驅動搜尋流：`toObservable(this.searchTerm).pipe(debounceTime(300), switchMap(q => this.api.search(q))).subscribe(...)` 或再 `toSignal(...)` 接到模板。
- **Trip.com 情境**：即時價格推播用 Observable → toSignal 接到 template；表單或 URL 參數用 signal → toObservable 接到 debounceTime/switchMap 打 API。

---

## 2. 變更檢測與渲染優化 (Rendering & Change Detection)

### 2.1 OnPush 策略

- **用途**：減少子樹的變更檢測次數，搭配 Signals 或 async pipe 時最有效。
- **設計**：元件 `changeDetection: ChangeDetectionStrategy.OnPush`；輸入盡量用 signal 或 immutable 資料，必要時 `ChangeDetectorRef.markForCheck()`。
- **Trip.com 情境**：列表項、卡片、價格區塊等純展示元件一律 OnPush；列表很長時效益明顯。

### 2.2 增量水合 (Incremental Hydration) 與 Event Replay

- **用途**：SSR 下先出 HTML，再依「viewport 或 interaction」分批 hydrate，改善 TTI；水合前用戶操作可透過 Event Replay 在水合後重放。
- **設計**：Angular 的 `@defer` 可搭配 `on viewport` / `on interaction` 控制何時載入與執行；SSR 則需搭配 `@angular/ssr` 與 hydrate 策略（如 `ngSkipHydration`、`when` 條件）。
- **Trip.com 情境**：首屏以外區塊（推薦酒店、評論）用 @defer on viewport；表單或按鈕用 on interaction，兼顧首屏與互動體驗。

### 2.3 Deferrable Views（@defer）

- **用途**：程式碼分割與延遲載入，減少 initial bundle。
- **觸發器**：`on idle` | `on viewport(ref)` | `on interaction(ref)` | `on hover(ref)` | `on immediate` | `on timer(delay)` | `when(condition)`。
- **設計**：`@defer (on viewport(ref)) { ... } @placeholder { ... } @loading { ... } @error { ... }`。
- **Trip.com 情境**：地圖、評論區、推薦模組用 `on viewport`；進階篩選面板用 `on interaction` 或 `on hover`。

---

## 3. 企業級架構與模組化 (Advanced Architecture)

### 3.1 微前端（Module Federation / Native Federation）

- **用途**：多團隊、多應用（航班、酒店、行程）獨立部署，共用 shell 與部分依賴。
- **設計**：Webpack Module Federation 或 Angular Native Federation；遠端入口在 build 或 runtime 設定；shell 用動態 `loadRemoteModule` 載入。
- **Trip.com 情境**：航班搜尋、酒店搜尋、訂單中心各自為 remote；shell 負責導航、登入、購物車摘要。

### 3.2 Standalone 與 Nx Monorepo

- **用途**：無 NgModule 冗餘、利於 tree-shake 與 lazy load；Nx 管理多 app/lib、依賴邊界、增量建置。
- **設計**：全 Standalone 元件/指令/pipe；Nx 的 `@nx/angular` 與 dependency graph、boundaries（如 eslint 層級規則）。
- **Trip.com 情境**：domains（flights、hotels、cart、user）以 lib 或 app 邊界劃分；禁止 domain A 直接依賴 domain B，透過 shared kernel 或 events 通訊。

### 3.3 戰略設計（領域驅動 + 架構邊界）

- **用途**：防止循環依賴、保持領域邊界清晰。
- **設計**：Sheriff 或 Nx module boundaries：例如 `domain:flights` 只能 import `shared:*`、`core:*`，不能 import `domain:hotels`；跨領域透過 event bus 或 facade。
- **Trip.com 情境**：航班與酒店可共用「日期、旅客數」等 shared 型別；訂單提交由各自 domain 的 facade 呼叫 core API，不直接互相引用。

---

## 4. 進階狀態管理 (State Management)

### 4.1 NgRx SignalStore

- **用途**：功能/頁面級狀態，與 Signal 生態一致；可選 rxMethods 處理非同步。
- **設計**：`signalStore` + `withState`、`withComputed`、`withMethods`；需 entity 時用 `@ngrx/entities` 或 SignalStore 的 entity 輔助。
- **Trip.com 情境**：搜尋結果列表、篩選條件、排序用 SignalStore；航班/酒店列表用 entity 正規化，利於單筆更新與快取。

### 4.2 Component Store（頁面級）

- **用途**：單一頁面或流程的狀態與副作用，不污染全域。
- **設計**：類似 NgRx Component Store 或自建「injectable + signal」的 store，僅在該 route 的 component 樹內提供。
- **Trip.com 情境**：多步驟訂單流程（選航班 → 選加購 → 填旅客）每步一個 component store，結帳頁再彙總。

---

## 5. 基礎設施與安全性 (Engineering & Security)

### 5.1 SSR / SSG

- **用途**：SEO、首屏速度；Route-level 可選 SSR / SSG / CSR。
- **設計**：`@angular/ssr`、Express adapter；`server` 與 `browser` 入口分離；需 cache 時用 `HttpTransferCache` 或 transfer state。
- **Trip.com 情境**：搜尋結果列表、酒店 landing 用 SSR；訂單狀態、個人化用 CSR。

### 5.2 DI 進階

- **用途**：Functional interceptors/guards/resolvers、多層 provider、環境區分。
- **設計**：`inject()` 在 factory 或 functional guard 內使用；`multi: true` 的 token、自訂 `InjectionToken` 做 feature flags 或 config。
- **Trip.com 情境**：不同環境（staging/prod）注入不同 API base；多個 interceptors 依序處理 auth、logging、retry。

### 5.3 安全性（CSP、XSS）

- **用途**：符合 CSP、避免 XSS。
- **設計**：CSP meta 或 header 限制 inline script/style；動態內容用 `DomSanitizer`（如 `bypassSecurityTrustUrl` 僅在受控白名單）；Angular 預設 escape 模板，避免把未 sanitize 的 HTML 用 `innerHTML` 綁定。
- **實作要點**：`index.html` 可加 `<meta http-equiv="Content-Security-Policy" content="...">`（或由 server 回傳 CSP header）；需綁定信任連結時用 `sanitizer.bypassSecurityTrustUrl(url)`，勿對使用者輸入直接 bypass。
- **Trip.com 情境**：用戶生成內容（評論、備註）一律經 sanitizer；外鏈（如酒店官網）用白名單與 `rel="noopener"`。

---

## 6. 自動化測試 (Modern Testing)

### 6.1 單元測試（Vitest / Jest）

- **用途**：取代 Karma，更快、與 ESM 友善。
- **設計**：Vitest 的 `vi.mock`、`@angular/core/testing` 的 `TestBed`；store、service、pipe 單測不開 DOM。
- **Trip.com 情境**：價格計算、稅金、篩選邏輯、store 的 computed 與 methods 用 Vitest 單測。

### 6.2 E2E 與組件測試（Playwright / Cypress + Testing Library）

- **用途**：關鍵流程（搜尋 → 選航班 → 結帳）E2E；元件層「以使用者行為」測試用 Testing Library。
- **設計**：Playwright 多瀏覽器、可並行；Angular Testing Library 的 `render`、`screen.getByRole` 查詢，避免依賴實作細節。
- **Trip.com 情境**：預訂流程、登入/登出、購物車同步用 E2E；日期選擇器、旅客表單用組件測試。

---

## 7. 本專案對應實作一覽

| 技術 | 本專案對應 |
|------|------------|
| Signals / computed / effect | `CartStore`、`ProductsComponent` 搜尋與列表 |
| linkedSignal | `CartStore` 選中項（或篩選預設選項）範例 |
| httpResource | `RecommendationResourceComponent`（或產品詳情）使用公開 API 示範 |
| Zoneless | `app.config.ts` 內註解說明，可切換 |
| OnPush | 主要元件設 `changeDetection: OnPush` |
| @defer | 商品頁「推薦區塊」`on viewport`、可選 `on hover` |
| toSignal / toObservable | 搜尋或路由範例註解/小範例 |
| Resolver / Guard / Interceptor | 結帳 resolver、auth guard、logging/auth interceptors |
| Standalone / Lazy load | 全 Standalone、routes 使用 loadComponent |
| Security | `index.html` CSP 註解、DomSanitizer 使用說明 |
| Testing | Vitest 設定 + 至少一個元件或 store 單測 |

此架構文件可與倉庫內程式註解對照，作為「Trip.com 等級」面試與實作的技術地圖。
