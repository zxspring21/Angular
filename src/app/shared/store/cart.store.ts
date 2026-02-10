/**
 * 購物車狀態 - Signals + linkedSignal（v19+）
 * 面試重點：linkedSignal 處理「依賴其他 signal 且可手動覆寫」的狀態（如選中項），
 * 當來源（購物車列表）變動時自動重置，避免選到已刪除項目（Trip.com 等級情境）
 */
import { Injectable, signal, computed, linkedSignal } from '@angular/core';
import { CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly items = signal<CartItem[]>([]);

  readonly count = computed(() =>
    this.items().reduce((sum, i) => sum + i.quantity, 0)
  );
  readonly total = computed(() =>
    this.items().reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  );
  readonly cartItems = computed(() => [...this.items()]);

  /**
   * 當前「選中」的商品 ID（用於高亮、詳情等）。
   * 當 items 變動時會依 computation 重算（取第一筆 id）；也可 set(id) 手動覆寫。
   */
  readonly selectedItemId = linkedSignal<string | null>(() => this.items()[0]?.product.id ?? null);

  add(product: Product, quantity = 1): void {
    this.items.update((list) => {
      const idx = list.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const next = [...list];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + quantity,
        };
        return next;
      }
      return [...list, { product, quantity }];
    });
  }

  remove(productId: string): void {
    this.items.update((list) => list.filter((i) => i.product.id !== productId));
  }

  setQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.remove(productId);
      return;
    }
    this.items.update((list) =>
      list.map((i) =>
        i.product.id === productId ? { ...i, quantity } : i
      )
    );
  }

  /** 手動設定選中項（linkedSignal 可寫）；列表變動時會依 computation 自動更新 */
  setSelectedId(id: string | null): void {
    this.selectedItemId.set(id);
  }

  clear(): void {
    this.items.set([]);
  }

  /** 結帳時取得商品 ID 列表，供 API 使用 */
  getProductIds(): string[] {
    return this.items().flatMap((i) =>
      Array(i.quantity).fill(i.product.id)
    );
  }
}
