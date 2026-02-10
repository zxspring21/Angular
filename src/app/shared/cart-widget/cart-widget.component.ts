/**
 * 購物車小工具 - Signals + OnPush
 */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartStore } from '../store/cart.store';
import { CurrencyTwPipe } from '../pipes/currency-tw.pipe';

@Component({
  selector: 'app-cart-widget',
  standalone: true,
  imports: [RouterLink, CurrencyTwPipe],
  template: `
    <a routerLink="/cart" class="cart-widget">
      <span>🛒</span>
      <span class="badge">{{ cartStore.count() }}</span>
      <span class="total">{{ cartStore.total() | currencyTw }}</span>
    </a>
  `,
  styles: [`
    .cart-widget {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.25rem 0.75rem;
      background: rgba(255,255,255,0.2);
      border-radius: 8px;
      color: inherit;
      text-decoration: none;
    }
    .badge {
      background: var(--cart-badge);
      color: white;
      padding: 0.1rem 0.4rem;
      border-radius: 10px;
      font-size: 0.85rem;
    }
    .total { font-weight: bold; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartWidgetComponent {
  readonly cartStore = inject(CartStore);
}
