import { Injectable, signal } from '@angular/core';
import { Item } from '../models/item.model';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private storageKey = 'ecommerce_favorites_items';

  favorites = signal<Item[]>(this.loadFavorites());
  totalCount = signal(this.favorites().length);

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key === this.storageKey) {
          const items = this.loadFavorites();
          this.favorites.set(items);
          this.totalCount.set(items.length);
        }
      });
      window.addEventListener('apexshop-favorites-changed', () => {
        const items = this.loadFavorites();
        this.favorites.set(items);
        this.totalCount.set(items.length);
      });
    }
  }

  private loadFavorites(): Item[] {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = localStorage.getItem(this.storageKey);
        const items = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(items)) {
          return [];
        }
        return items.filter((item, index, list) =>
          item && item._id && list.findIndex((candidate) => candidate._id === item._id) === index
        );
      } catch (e) {
        return [];
      }
    }
    return [];
  }

  private saveFavorites(items: Item[]): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.storageKey, JSON.stringify(items));
    }
    this.favorites.set(items);
    this.totalCount.set(items.length);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('apexshop-favorites-changed'));
    }
  }

  isFavorite(itemId: string): boolean {
    return this.favorites().some((item) => item._id === itemId);
  }

  toggleFavorite(item: Item): boolean {
    const current = this.loadFavorites();
    const exists = current.some((favorite) => favorite._id === item._id);
    let updated: Item[];

    if (exists) {
      updated = current.filter((i) => i._id !== item._id);
    } else {
      updated = [...current, item];
    }

    this.saveFavorites(updated);
    return !exists;
  }

  removeFavorite(itemId: string): void {
    const updated = this.loadFavorites().filter((i) => i._id !== itemId);
    this.saveFavorites(updated);
  }
}
