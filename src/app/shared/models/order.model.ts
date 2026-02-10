import { Product } from './product.model';

/** 訂單摘要 - 結帳頁與 Resolver 使用 */
export interface OrderSummary {
  items: Product[];
  subtotal: number;
  tax: number;
  total: number;
}
