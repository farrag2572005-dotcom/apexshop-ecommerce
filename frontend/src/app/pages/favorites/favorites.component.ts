import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../core/services/favorites.service';
import { CartService } from '../../core/services/cart.service';
import { Item } from '../../core/models/item.model';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="favorites-page">
      <div class="container">
        <!-- Header -->
        <div class="page-header">
          <h1 class="page-title">My Favorites</h1>
          <p class="page-subtitle">Your saved products list, stored securely on this device</p>
        </div>

        @if (favoritesService.favorites().length === 0) {
          <div class="empty-favorites card">
            <div class="heart-icon-circle">
              <i class="fa-regular fa-heart"></i>
            </div>
            <h2>Your favorites list is empty</h2>
            <p>Save items you like by clicking the heart icon while browsing our store.</p>
            <a routerLink="/" class="btn btn-primary btn-lg mt-3">
              <i class="fa-solid fa-bag-shopping"></i>
              <span>Explore Products</span>
            </a>
          </div>
        } @else {
          <div class="favorites-grid">
            @for (item of favoritesService.favorites(); track item._id) {
              <div class="favorite-card card">
                <div class="fav-img-wrap">
                  <img
                    [src]="item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80'"
                    [alt]="item.name"
                    class="fav-img"
                  />
                  <button
                    (click)="removeFavorite(item._id)"
                    class="remove-fav-btn"
                    title="Remove from favorites"
                  >
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                </div>

                <div class="fav-body">
                  <span class="fav-category">{{ getCategoryName(item.category) }}</span>
                  <h3 class="fav-title">
                    <a [routerLink]="['/item', item._id]">{{ item.name }}</a>
                  </h3>
                  <div class="fav-price">
                    <span>$</span>{{ item.price | number:'1.2-2' }}
                  </div>

                  <div class="fav-actions">
                    <button (click)="addToCart(item)" class="btn btn-primary btn-sm flex-1">
                      <i class="fa-solid fa-cart-plus"></i>
                      <span>Add to Cart</span>
                    </button>
                    <a [routerLink]="['/item', item._id]" class="btn btn-secondary btn-sm">
                      <i class="fa-solid fa-eye"></i>
                    </a>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .favorites-page {
      padding: 3rem 0 5rem;
    }
    .page-header {
      margin-bottom: 2.5rem;
    }
    .page-title {
      font-size: 2.25rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 0.35rem;
    }
    .page-subtitle {
      color: var(--gray-500);
      font-size: 1rem;
    }
    .empty-favorites {
      text-align: center;
      padding: 4.5rem 2rem;
      max-width: 560px;
      margin: 2rem auto;
      border-radius: var(--radius-xl);
    }
    .heart-icon-circle {
      width: 72px;
      height: 72px;
      border-radius: var(--radius-full);
      background: #fdf2f8;
      color: #ec4899;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      margin: 0 auto 1.5rem;
    }
    .empty-favorites h2 {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--gray-800);
      margin-bottom: 0.5rem;
    }
    .empty-favorites p {
      color: var(--gray-500);
      max-width: 400px;
      margin: 0 auto 1.5rem;
    }
    .favorites-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.75rem;
    }
    .favorite-card {
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .fav-img-wrap {
      position: relative;
      height: 200px;
      background: var(--gray-100);
    }
    .fav-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .remove-fav-btn {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      width: 34px;
      height: 34px;
      border-radius: var(--radius-full);
      background: rgba(255, 255, 255, 0.95);
      border: none;
      color: var(--danger);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: var(--shadow-sm);
      transition: all 0.2s;
    }
    .remove-fav-btn:hover {
      background: var(--danger);
      color: #fff;
    }
    .fav-body {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .fav-category {
      font-size: 0.725rem;
      font-weight: 700;
      color: var(--primary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.25rem;
    }
    .fav-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: 0.5rem;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .fav-title a:hover {
      color: var(--primary);
    }
    .fav-price {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 1rem;
    }
    .fav-price span {
      font-size: 0.9rem;
      color: var(--primary);
      margin-right: 2px;
    }
    .fav-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: auto;
    }
  `]
})
export class FavoritesComponent {
  constructor(
    public favoritesService: FavoritesService,
    private cartService: CartService
  ) {}

  removeFavorite(id: string): void {
    this.favoritesService.removeFavorite(id);
  }

  addToCart(item: Item): void {
    this.cartService.addToCart(item, 1);
  }

  getCategoryName(cat: Category | { _id: string; name: string } | string): string {
    if (typeof cat === 'object' && cat && cat.name) return cat.name;
    return 'General';
  }
}

