/**
 * CartStore 單元測試 — 示範 Vitest + Angular TestBed
 * 面試重點：Signal store 的 count/total/selectedItemId 與 add/remove/setQuantity 行為
 */
import { TestBed } from '@angular/core/testing';
import { CartStore } from './cart.store';
import { Product } from '../models/product.model';

const mockProduct: Product = {
  id: 'p1',
  name: 'Test Product',
  price: 100,
  category: 'Test',
};

describe('CartStore', () => {
  let store: CartStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(CartStore);
    store.clear();
  });

  it('should have count 0 and total 0 when empty', () => {
    expect(store.count()).toBe(0);
    expect(store.total()).toBe(0);
    expect(store.selectedItemId()).toBeNull();
  });

  it('should add product and update count and total', () => {
    store.add(mockProduct, 2);
    expect(store.count()).toBe(2);
    expect(store.total()).toBe(200);
    expect(store.cartItems().length).toBe(1);
    expect(store.selectedItemId()).toBe('p1');
  });

  it('should increase quantity when adding same product', () => {
    store.add(mockProduct, 1);
    store.add(mockProduct, 2);
    expect(store.count()).toBe(3);
    expect(store.total()).toBe(300);
    expect(store.cartItems().length).toBe(1);
  });

  it('should remove product and reset selectedItemId when list becomes empty', () => {
    store.add(mockProduct, 1);
    expect(store.selectedItemId()).toBe('p1');
    store.remove('p1');
    expect(store.count()).toBe(0);
    expect(store.selectedItemId()).toBeNull();
  });

  it('should set quantity to 0 and remove item', () => {
    store.add(mockProduct, 2);
    store.setQuantity('p1', 0);
    expect(store.count()).toBe(0);
    expect(store.cartItems().length).toBe(0);
  });

  it('getProductIds should return flat list of ids for checkout', () => {
    store.add(mockProduct, 2);
    store.add({ ...mockProduct, id: 'p2' }, 1);
    expect(store.getProductIds()).toEqual(['p1', 'p1', 'p2']);
  });
});
