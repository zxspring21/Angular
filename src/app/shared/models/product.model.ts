/** 商品模型 - 與後端/資料庫結構對齊 */
export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
}
