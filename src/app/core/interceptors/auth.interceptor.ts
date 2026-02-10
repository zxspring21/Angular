/**
 * HTTP 攔截器 - 認證 (Auth Interceptor)
 * 面試重點：用 functional interceptor 為每個請求自動附加 token，無需 NgModule
 */
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // 實務上從 AuthService 或 Cookie 取得 token
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null;
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }
  return next(req);
};
