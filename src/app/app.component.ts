/**
 * 根元件 - Standalone + OnPush
 * 面試重點：OnPush 搭配 Signals/async 可減少 CD 次數（Trip.com 等級優化）
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CartWidgetComponent } from './shared/cart-widget/cart-widget.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet, CartWidgetComponent],
  template: `
    <header class="app-header">
      <a routerLink="/products" routerLinkActive="active">商品</a>
      <a routerLink="/cart" routerLinkActive="active">購物車</a>
      <a routerLink="/checkout" routerLinkActive="active">結帳</a>
      <app-cart-widget />
    </header>
    <main class="app-main">
      <router-outlet />
    </main>
  `,
  styles: [`
    .app-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1.5rem;
      background: var(--primary);
      color: white;
    }
    .app-header a {
      color: inherit;
      text-decoration: none;
    }
    .app-header a.active { font-weight: bold; }
    .app-main { padding: 1.5rem; max-width: 1200px; margin: 0 auto; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
