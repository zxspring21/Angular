/**
 * 商品列表頁 - 示範：Debounce、Signals、Lazy Load、OnPush、@defer、httpResource
 * 進階：@defer (on viewport) 延遲載入推薦區塊，減少 initial bundle（Trip.com 等級）
 */
import { ChangeDetectionStrategy, Component, inject, signal, effect, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatabaseService } from '../../core/services/database.service';
import { CartStore } from '../../shared/store/cart.store';
import { DebounceDirective } from '../../shared/directives/debounce.directive';
import { CurrencyTwPipe } from '../../shared/pipes/currency-tw.pipe';
import { Product } from '../../shared/models/product.model';
import { RecommendationResourceComponent } from '../recommendation-resource/recommendation-resource.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [DebounceDirective, CurrencyTwPipe, RecommendationResourceComponent],
  template: `
    <h1>商品列表</h1>
    <p class="hint">搜尋框使用 appDebounce 指令，300ms 防抖後才打 API（見 console）</p>
    <input
      type="search"
      placeholder="搜尋商品名稱或分類..."
      [appDebounce]="300"
      (debounced)="onSearch($event)"
    />
    @if (loading()) {
      <p>載入中...</p>
    } @else {
      <ul class="product-list">
        @for (p of products(); track p.id) {
          <li>
            <span>{{ p.name }}</span>
            <span>{{ p.price | currencyTw }}</span>
            <span>{{ p.category }}</span>
            <button type="button" (click)="addToCart(p)">加入購物車</button>
          </li>
        }
      </ul>
      @if (products().length === 0) {
        <p>沒有符合的商品</p>
      }
    }
    <!-- @defer (on viewport)：進入視窗才載入 chunk，示範 Trip.com 等級增量載入 -->
    @defer (on viewport(anchor)) {
      <app-recommendation-resource />
    } @placeholder {
      <div #anchor class="defer-placeholder">推薦區塊（捲動到此處才載入）</div>
    } @loading (minimum 300ms) {
      <div class="defer-loading">載入推薦中…</div>
    }
  `,
  styles: [`
    .hint { color: #666; font-size: 0.9rem; margin-bottom: 1rem; }
    input[type="search"] {
      width: 100%;
      max-width: 400px;
      padding: 0.5rem 0.75rem;
      margin-bottom: 1rem;
      border: 1px solid #ccc;
      border-radius: 6px;
    }
    .product-list {
      list-style: none;
      padding: 0;
      display: grid;
      gap: 0.75rem;
    }
    .product-list li {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .product-list li span:first-of-type { flex: 1; }
    .product-list button {
      padding: 0.4rem 0.8rem;
      background: var(--primary);
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    }
    .product-list button:hover { background: var(--primary-dark); }
    .defer-placeholder { padding: 1rem; color: #888; border: 1px dashed #ccc; border-radius: 8px; margin-top: 2rem; }
    .defer-loading { padding: 1rem; color: #666; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsComponent {
  private db = inject(DatabaseService);
  private cartStore = inject(CartStore);

  private searchTerm = signal('');
  readonly loading = signal(false);
  readonly products = signal<Product[]>([]);

  private destroyRef = inject(DestroyRef);

  constructor() {
    // effect：當 searchTerm 變更時自動呼叫 API；takeUntilDestroyed 避免記憶體洩漏
    effect(() => {
      const q = this.searchTerm();
      this.loading.set(true);
      this.db
        .getProducts(q)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (list) => {
            this.products.set(list);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
    });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  addToCart(product: Product): void {
    this.cartStore.add(product, 1);
  }
}
