/**
 * 購物車頁 - 示範：Signals、linkedSignal 選中項、OnPush
 */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartStore } from '../../shared/store/cart.store';
import { CurrencyTwPipe } from '../../shared/pipes/currency-tw.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, CurrencyTwPipe],
  template: `
    <h1>購物車</h1>
    @if (cartStore.count() === 0) {
      <p>購物車是空的，<a routerLink="/products">去逛逛</a></p>
    } @else {
      <ul class="cart-list">
        @for (item of cartStore.cartItems(); track item.product.id) {
          <li [class.selected]="cartStore.selectedItemId() === item.product.id" (click)="cartStore.setSelectedId(item.product.id)">
            <span>{{ item.product.name }}</span>
            <span>{{ item.product.price | currencyTw }} × {{ item.quantity }}</span>
            <span>{{ item.product.price * item.quantity | currencyTw }}</span>
            <div class="actions" (click)="$event.stopPropagation()">
              <button type="button" (click)="updateQty(item.product.id, item.quantity - 1)">−</button>
              <span>{{ item.quantity }}</span>
              <button type="button" (click)="updateQty(item.product.id, item.quantity + 1)">+</button>
              <button type="button" class="remove" (click)="cartStore.remove(item.product.id)">移除</button>
            </div>
          </li>
        }
      </ul>
      <p class="total">總計：{{ cartStore.total() | currencyTw }}</p>
      <a routerLink="/checkout" class="btn">前往結帳</a>
    }
  `,
  styles: [`
    .cart-list {
      list-style: none;
      padding: 0;
      display: grid;
      gap: 0.75rem;
    }
    .cart-list li {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .cart-list li span:first-of-type { flex: 1; }
    .actions { display: flex; align-items: center; gap: 0.5rem; }
    .actions button {
      padding: 0.25rem 0.5rem;
      border: 1px solid #ccc;
      border-radius: 4px;
      background: #f5f5f5;
      cursor: pointer;
    }
    .actions button.remove { color: #c62828; border-color: #c62828; }
    .total { font-size: 1.25rem; font-weight: bold; margin: 1rem 0; }
    .btn {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      background: var(--primary);
      color: white;
      border-radius: 8px;
      text-decoration: none;
    }
    .btn:hover { background: var(--primary-dark); }
    .cart-list li.selected { outline: 2px solid var(--primary); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartComponent {
  readonly cartStore = inject(CartStore);

  updateQty(productId: string, qty: number): void {
    this.cartStore.setQuantity(productId, qty);
  }
}
