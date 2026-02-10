/**
 * 路由設定 - 示範 Lazy Loading（懶加載）
 * 面試重點：大型系統透過 loadComponent / loadChildren 延遲載入功能模組，減少 initial bundle 體積
 */
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { checkoutResolver } from './features/checkout/checkout.resolver';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  // 懶加載：只有進入該路由時才下載對應的 chunk
  {
    path: 'products',
    loadComponent: () =>
      import('./features/products/products.component').then((m) => m.ProductsComponent),
    title: '商品列表',
  },
  {
    path: 'cart',
    loadComponent: () =>
      import('./features/cart/cart.component').then((m) => m.CartComponent),
    title: '購物車',
  },
  // 需登入才能進入，並用 Resolver 預先載入訂單資料
  {
    path: 'checkout',
    loadComponent: () =>
      import('./features/checkout/checkout.component').then((m) => m.CheckoutComponent),
    title: '結帳',
    canActivate: [authGuard],
    resolve: {
      orderSummary: checkoutResolver,
    },
  },
  { path: '**', redirectTo: 'products' },
];
