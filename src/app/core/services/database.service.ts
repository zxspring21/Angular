/**
 * 資料庫 / 後端整合服務 (Database Service)
 * 面試重點：
 * - 集中所有與「持久化」或 API 的溝通，單一職責、方便替換成真實 REST/GraphQL
 * - 此處用 in-memory + delay 模擬，實務上改為 this.http.get<T>(url) 即可
 * - 回傳 Observable 利於取消、重試、與 async pipe / takeUntilDestroyed 整合
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { Product } from '../../shared/models/product.model';
import { OrderSummary } from '../../shared/models/order.model';

// 模擬資料 - 實務上由後端提供
const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: '無線鍵盤', price: 1290, category: '3C' },
  { id: '2', name: '藍牙耳機', price: 2190, category: '3C' },
  { id: '3', name: '螢幕支架', price: 890, category: '周邊' },
  { id: '4', name: 'USB-C Hub', price: 1590, category: '周邊' },
  { id: '5', name: '機械式鍵盤', price: 3290, category: '3C' },
  { id: '6', name: '滑鼠墊', price: 390, category: '周邊' },
];

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private http = inject(HttpClient);

  /**
   * 取得商品列表（模擬 API：延遲 300ms）
   */
  getProducts(query?: string): Observable<Product[]> {
    let list = [...MOCK_PRODUCTS];
    if (query?.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    return of(list).pipe(delay(300));
  }

  /**
   * 取得單一商品（模擬 API）
   */
  getProductById(id: string): Observable<Product | undefined> {
    const product = MOCK_PRODUCTS.find((p) => p.id === id);
    return of(product).pipe(delay(150));
  }

  /**
   * 提交訂單 / 取得結帳摘要（模擬 API）
   */
  getOrderSummary(cartItemIds: string[]): Observable<OrderSummary> {
    const items = MOCK_PRODUCTS.filter((p) => cartItemIds.includes(p.id));
    const subtotal = items.reduce((sum, p) => sum + p.price, 0);
    return of({
      items,
      subtotal,
      tax: Math.round(subtotal * 0.05),
      total: Math.round(subtotal * 1.05),
    }).pipe(delay(400));
  }
}
