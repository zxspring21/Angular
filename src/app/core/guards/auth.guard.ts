/**
 * 路由守衛 - 認證 (Auth Guard)
 * 面試重點：functional guard 決定是否允許進入路由；可回傳 UrlTree 導向登入頁
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const hasToken =
    typeof localStorage !== 'undefined' && !!localStorage.getItem('auth_token');
  if (hasToken) return true;
  // 未登入可選擇導向登入頁；此範例簡化為允許進入（方便示範）
  return router.createUrlTree(['/products']);
};
