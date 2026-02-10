/**
 * HTTP 攔截器 - 日誌 (Logging Interceptor)
 * 面試重點：functional interceptor 可 tap 請求/回應，用於除錯或監控
 */
import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const started = Date.now();
  return next(req).pipe(
    tap({
      next: () =>
        console.debug(`[HTTP] ${req.method} ${req.url} ${Date.now() - started}ms`),
      error: (err) =>
        console.warn(`[HTTP] ${req.method} ${req.url} failed`, err),
    })
  );
};
