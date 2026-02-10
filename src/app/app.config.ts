/**
 * 應用程式組態 (Application Config)
 * 面試重點：provide* API、可選 Zoneless（Trip.com 等級優化）
 *
 * 進階：啟用 Zoneless 可改為下方註解，並移除 zone.js polyfill，以獲得更小 bundle、更清晰堆疊。
 * import { provideExperimentalZonelessChangeDetection } from '@angular/core/experimental/zoneless';
 * providers: [ provideExperimentalZonelessChangeDetection(), ... ]
 */
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { loggingInterceptor } from './core/interceptors/logging.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // 路由：輸入綁定 + 視圖轉場動畫
    provideRouter(
      routes,
      withComponentInputBinding(), // 路由參數可直接綁定到元件 @Input()
      withViewTransitions()       // 路由切換時可套用動畫
    ),
    // HTTP 客戶端（Fetch 後端）
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, loggingInterceptor])
    ),
  ],
};
