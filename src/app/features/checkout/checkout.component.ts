/**
 * 結帳頁 - 示範：Resolver 取得 orderSummary、input 綁定路由資料、Signals
 * 由路由 loadComponent 懶加載；資料由 checkoutResolver 在啟用前載入
 */
import { ChangeDetectionStrategy, Component, input, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OrderSummary } from '../../shared/models/order.model';
import { CartStore } from '../../shared/store/cart.store';
import { CurrencyTwPipe } from '../../shared/pipes/currency-tw.pipe';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CurrencyTwPipe],
  template: `
    <h1>結帳</h1>
    @if (orderSummary(); as summary) {
      <ul class="summary-list">
        @for (item of summary.items; track item.id) {
          <li>{{ item.name }} — {{ item.price | currencyTw }}</li>
        }
      </ul>
      <p>小計：{{ summary.subtotal | currencyTw }}</p>
      <p>稅額：{{ summary.tax | currencyTw }}</p>
      <p class="total">應付：{{ summary.total | currencyTw }}</p>
      <button type="button" class="btn" (click)="submit()">確認送出</button>
    } @else {
      <p>無法載入訂單摘要</p>
    }
  `,
  styles: [`
    .summary-list { list-style: none; padding: 0; }
    .summary-list li { padding: 0.25rem 0; }
    .total { font-size: 1.25rem; font-weight: bold; }
    .btn {
      margin-top: 1rem;
      padding: 0.75rem 1.5rem;
      background: var(--primary);
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
    }
    .btn:hover { background: var(--primary-dark); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutComponent {
  /**
   * 由路由 resolve 傳入的資料。
   * 面試重點：withComponentInputBinding() 會把 route.data['orderSummary'] 綁定到同名 input，
   * 元件不需再 inject ActivatedRoute 手動訂閱 data。
   */
  orderSummary = input.required<OrderSummary>();

  private cartStore = inject(CartStore);
  private router = inject(Router);

  submit(): void {
    this.cartStore.clear();
    this.router.navigate(['/products']);
  }
}
