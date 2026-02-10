/**
 * 結帳頁 Resolver - 在進入路由前先取得訂單摘要
 * 面試重點：Resolver 讓元件不需處理 loading 狀態，直接拿到 data；適合依賴路由的資料預載
 */
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { OrderSummary } from '../../shared/models/order.model';
import { CartStore } from '../../shared/store/cart.store';
import { DatabaseService } from '../../core/services/database.service';

export const checkoutResolver: ResolveFn<OrderSummary> = () => {
  const cart = inject(CartStore);
  const db = inject(DatabaseService);
  const ids = cart.getProductIds();
  if (ids.length === 0) {
    return db.getOrderSummary([]);
  }
  return db.getOrderSummary(ids);
};
