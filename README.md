# Shop Demo - Angular 進階技術示範（含 Trip.com 等級架構）

本專案模擬面試時「大型系統」常見考點：**Database 整合、購物車、Debounce、Signals、Lazy Loading**，並具備清晰架構與註解。進階部分對齊 **Trip.com 等級** 設計，引入 **Angular 18/19/20 與企業級架構** 技術清單，見 [`docs/TRIPCOM_ARCHITECTURE.md`](docs/TRIPCOM_ARCHITECTURE.md)。

---

## 技術清單與對應檔案

| 技術 | 說明 | 檔案位置 |
|------|------|----------|
| **Standalone 元件** | 無 NgModule，利於懶加載與 tree-shaking | 所有 `*.component.ts` |
| **Lazy Loading** | 路由進入時才載入對應 chunk | `app.routes.ts`、`loadComponent()` |
| **Signals** | 購物車狀態、衍生值 (computed)、effect | `shared/store/cart.store.ts`、`products.component.ts` |
| **Debounce** | 搜尋輸入防抖，減少 API 請求 | `shared/directives/debounce.directive.ts`、商品頁搜尋框 |
| **Database / API 整合** | 集中後端溝通，可替換為真實 HTTP | `core/services/database.service.ts` |
| **購物車 (狀態管理)** | Signal-based store，加入/移除/數量 | `shared/store/cart.store.ts`、`features/cart/` |
| **HTTP Interceptors** | 認證 token、日誌 | `core/interceptors/*.ts`、`app.config.ts` |
| **Guards** | 路由守衛（結帳需登入） | `core/guards/auth.guard.ts` |
| **Resolvers** | 進入結帳前預載訂單摘要 | `features/checkout/checkout.resolver.ts` |
| **Component Input Binding** | 路由 data 綁定到元件 @Input | `app.config.ts`（withComponentInputBinding）、`checkout.component.ts` |
| **View Transitions** | 路由切換動畫 | `app.config.ts`（withViewTransitions） |
| **inject()** | 建構式外依賴注入 | 各 service / component |
| **Control Flow** | @if、@for、@switch 新語法 | 各元件 template |
| **OnPush** | 變更檢測優化 | 各元件 `changeDetection: OnPush` |
| **@defer** | viewport/interaction 延遲載入 | 商品頁推薦區塊 |
| **linkedSignal** | 依賴狀態自動重置（v19+） | `CartStore.selectedItemId` |
| **httpResource** | 反應式 HTTP 資源（v19.2+ 實驗） | `RecommendationResourceComponent` |
| **Vitest** | 現代化單元測試 | `cart.store.vitest.ts`、`npm run test:vitest:run` |

---

## 專案結構（架構性）

```
src/app/
├── app.config.ts          # 全域 providers（router, http, interceptors）
├── app.routes.ts          # 路由 + 懶加載 + guard + resolve
├── app.component.ts       # 根元件 + 導航 + 購物車 widget
├── core/                  # 單例、全域服務、攔截器、守衛
│   ├── guards/
│   ├── interceptors/
│   └── services/
│       └── database.service.ts   # 資料庫/API 整合
├── shared/                # 可複用元件、指令、Pipe、Store
│   ├── directives/debounce.directive.ts
│   ├── pipes/currency-tw.pipe.ts
│   ├── store/cart.store.ts       # Signals 購物車
│   ├── models/
│   └── cart-widget/
└── features/              # 依功能切分的懶加載模組
    ├── products/          # 商品列表、搜尋（debounce）、加入購物車
    ├── cart/              # 購物車明細、數量調整
    └── checkout/          # 結帳、Resolver 預載、input 綁定
```

---

## 如何執行

```bash
cd shop-demo
npm install
npm start
```

瀏覽 `http://localhost:4200`。可依序操作：商品搜尋（觀察 debounce）、加入購物車、購物車加減數量與選中項（linkedSignal）、捲動到頁底觸發推薦區塊（@defer + httpResource）、前往結帳（Resolver 會先載入訂單摘要）。

**單元測試（Vitest）**：`npm run test:vitest:run` 或 `npm run test:vitest`（watch）。

---

## 面試可強調的設計點

1. **單一職責**：Database 只負責資料、CartStore 只負責購物車狀態、Debounce 只做防抖。
2. **依賴注入**：用 `inject()` 與 `providedIn: 'root'` 管理依賴與生命週期。
3. **反應式**：Signals + computed + effect 處理 UI 狀態；HTTP 用 Observable。
4. **效能**：Lazy loading 降低 initial bundle；debounce 降低請求頻率；Signal 細粒度更新。
5. **可測試性**：Service 與 Store 可單元測試；Interceptor/Guard/Resolver 可獨立測試。

---

## 學習路徑建議

1. 先看 `app.routes.ts` 與 `app.config.ts` 理解路由與全域設定。
2. 再看 `cart.store.ts` 理解 Signal / computed。
3. 接著看 `debounce.directive.ts` 與商品頁的搜尋流程。
4. 最後看 `checkout.resolver.ts` 與 `checkout.component.ts` 理解 Resolver 與 input 綁定。

每個檔案內都有註解標註「面試重點」或技術說明，方便對照文件與面試準備。
