import { Injectable, signal, computed } from '@angular/core';
import { Item } from '../models/item.model';

export interface CartItem {
  item: Item;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private storageKey = 'ecommerce_cart_items';
  private revision = signal(0);

  cartItems = signal<CartItem[]>(this.loadCart());

  totalCount = computed(() => {
    this.revision();
    return this.cartItems().reduce((acc, curr) => acc + curr.quantity, 0);
  });

  totalAmount = computed(() =>
    this.cartItems().reduce(
      (acc, curr) => acc + curr.item.price * curr.quantity,
      0
    )
  );

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key === this.storageKey) {
          this.cartItems.set(this.loadCart());
          this.revision.update((value) => value + 1);
        }
      });
      window.addEventListener('apexshop-cart-changed', () => {
        this.cartItems.set(this.loadCart());
        this.revision.update((value) => value + 1);
      });
    }
  }

  private loadCart(): CartItem[] {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = localStorage.getItem(this.storageKey);
        return saved ? JSON.parse(saved) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  }

  private saveCart(items: CartItem[]): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.storageKey, JSON.stringify(items));
    }
    this.cartItems.set(items);
    this.revision.update((value) => value + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('apexshop-cart-changed'));
    }
  }

  addToCart(item: Item, quantity: number = 1): void {
    const current = [...this.cartItems()];
    const index = current.findIndex((ci) => ci.item._id === item._id);

    if (index > -1) {
      current[index] = {
        ...current[index],
        quantity: current[index].quantity + quantity
      };
    } else {
      current.push({ item, quantity });
    }

    this.saveCart(current);
  }

  updateQuantity(itemId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(itemId);
      return;
    }

    const current = this.loadCart().map((ci) => {
      if (ci.item._id === itemId) {
        return { ...ci, quantity };
      }
      return ci;
    });

    this.saveCart(current);
  }

  removeFromCart(itemId: string): void {
    const filtered = this.cartItems().filter((ci) => ci.item._id !== itemId);
    this.saveCart(filtered);
  }

  clearCart(): void {
    this.saveCart([]);
  }
}
