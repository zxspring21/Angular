import { Product } from './product.model';

/** 購物車項目：商品 + 數量 */
export interface CartItem {
  product: Product;
  quantity: number;
}
