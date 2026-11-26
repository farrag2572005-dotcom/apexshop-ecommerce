import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ItemService } from '../../core/services/item.service';
import { CartService } from '../../core/services/cart.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { Item } from '../../core/models/item.model';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-item-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="details-page">
      <div class="container">
        <!-- Breadcrumb -->
        <nav class="breadcrumb-nav">
          <a routerLink="/"><i class="fa-solid fa-house"></i> Home</a>
          <i class="fa-solid fa-chevron-right separator"></i>
          <span>{{ item?.name || 'Item Details' }}</span>
        </nav>

        @if (loading) {
          <div class="loading-state">
            <i class="fa-solid fa-spinner fa-spin"></i>
            <p>Loading product details...</p>
          </div>
        } @else if (!item) {
          <div class="empty-state">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <h3>Product not found</h3>
            <a routerLink="/" class="btn btn-primary mt-3">Back to Store</a>
          </div>
        } @else {
          <div class="details-layout">
            <!-- Product Image -->
            <div class="product-gallery">
              <div class="main-image-wrap card">
                <img
                  [src]="item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'"
                  [alt]="item.name"
                  class="details-img"
                />
              </div>
            </div>

            <!-- Product Info -->
            <div class="product-info-panel">
              <div class="category-tag">
                {{ getCategoryName(item.category) }}
              </div>
              <h1 class="item-title">{{ item.name }}</h1>

              <!-- Stock & Rating -->
              <div class="stock-status-row">
                <span class="badge badge-instock">
                  <i class="fa-solid fa-circle-check"></i> In Stock & Ready to Deliver
                </span>
                <span class="notice-text">
                  <i class="fa-solid fa-phone"></i> Phone order confirmation
                </span>
              </div>

              <!-- Price Box -->
              <div class="price-box">
                <span class="currency">$</span>
                <span class="price-value">{{ item.price | number:'1.2-2' }}</span>
              </div>

              <!-- Description -->
              <div class="description-section">
                <h3>About This Item</h3>
                <p>{{ item.description }}</p>
              </div>

              <!-- Purchase & Actions Area -->
              <div class="purchase-actions-box card">
                <div class="quantity-picker-row">
                  <label class="qty-label">Quantity to Add:</label>
                  <div class="qty-stepper">
                    <button (click)="decreaseQty()" [disabled]="orderQuantity <= 1" class="step-btn">
                      <i class="fa-solid fa-minus"></i>
                    </button>
                    <span class="qty-value">{{ orderQuantity }}</span>
                    <button (click)="increaseQty()" class="step-btn">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>

                <div class="buttons-row">
                  <button (click)="addToCart()" class="btn btn-primary btn-lg flex-1">
                    <i class="fa-solid fa-cart-plus"></i>
                    <span>Add to Cart ({{ orderQuantity }})</span>
                  </button>

                  <button
                    (click)="toggleFavorite()"
                    [class.favorited]="favoritesService.isFavorite(item._id)"
                    class="btn btn-secondary btn-lg heart-action"
                    title="Toggle Favorite"
                  >
                    <i class="fa-solid fa-heart"></i>
                  </button>
                </div>

                <!-- Phone call delivery note -->
                <div class="phone-delivery-notice">
                  <i class="fa-solid fa-truck-fast"></i>
                  <div>
                    <strong>Phone Call Confirmation & Delivery</strong>
                    <p>Once ordered, our representative will contact you via phone call to verify and deliver your package.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .details-page {
      padding: 2.5rem 0 4rem;
    }
    .breadcrumb-nav {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      font-size: 0.9rem;
      color: var(--gray-500);
      margin-bottom: 2rem;
    }
    .breadcrumb-nav a {
      color: var(--gray-600);
      font-weight: 500;
    }
    .breadcrumb-nav a:hover {
      color: var(--primary);
    }
    .separator {
      font-size: 0.75rem;
      color: var(--gray-400);
    }
    .details-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3.5rem;
      align-items: start;
    }
    .product-gallery {
      position: sticky;
      top: 96px;
    }
    .main-image-wrap {
      height: 480px;
      overflow: hidden;
      border-radius: var(--radius-xl);
      background: #fff;
    }
    .details-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .category-tag {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--primary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.5rem;
    }
    .item-title {
      font-size: 2.25rem;
      font-weight: 800;
      color: var(--gray-900);
      line-height: 1.25;
      margin-bottom: 1rem;
    }
    .stock-status-row {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .notice-text {
      font-size: 0.85rem;
      color: var(--gray-500);
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
    .price-box {
      display: flex;
      align-items: baseline;
      margin-bottom: 1.75rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--gray-200);
    }
    .currency {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--primary);
      margin-right: 4px;
    }
    .price-value {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--gray-900);
    }
    .description-section {
      margin-bottom: 2rem;
    }
    .description-section h3 {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--gray-800);
      margin-bottom: 0.5rem;
    }
    .description-section p {
      color: var(--gray-600);
      font-size: 0.95rem;
      line-height: 1.7;
    }
    .purchase-actions-box {
      padding: 1.75rem;
      background: #fff;
      border-radius: var(--radius-xl);
    }
    .quantity-picker-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.5rem;
    }
    .qty-label {
      font-weight: 600;
      color: var(--gray-700);
      font-size: 0.95rem;
    }
    .qty-stepper {
      display: flex;
      align-items: center;
      background: var(--gray-100);
      border-radius: var(--radius-md);
      padding: 0.25rem;
    }
    .step-btn {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-sm);
      border: none;
      background: #fff;
      color: var(--gray-700);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 0.9rem;
      box-shadow: var(--shadow-sm);
      transition: background 0.15s;
    }
    .step-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .qty-value {
      width: 44px;
      text-align: center;
      font-weight: 700;
      font-size: 1.05rem;
      color: var(--gray-900);
    }
    .buttons-row {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .heart-action {
      padding: 0.85rem 1.25rem;
    }
    .heart-action.favorited {
      color: #ec4899;
      background: #fdf2f8;
      border-color: #fbcfe8;
    }
    .phone-delivery-notice {
      display: flex;
      gap: 0.85rem;
      padding: 1rem;
      background: var(--gray-50);
      border: 1px solid var(--gray-200);
      border-radius: var(--radius-md);
    }
    .phone-delivery-notice i {
      font-size: 1.25rem;
      color: var(--primary);
      margin-top: 2px;
    }
    .phone-delivery-notice strong {
      display: block;
      font-size: 0.875rem;
      color: var(--gray-900);
    }
    .phone-delivery-notice p {
      font-size: 0.8rem;
      color: var(--gray-600);
      margin: 0;
      line-height: 1.4;
    }
    .loading-state, .empty-state {
      text-align: center;
      padding: 5rem 1rem;
    }
    @media (max-width: 860px) {
      .details-layout {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
      .product-gallery {
        position: static;
      }
      .main-image-wrap {
        height: 340px;
      }
    }
  `]
})
export class ItemDetailsComponent implements OnInit {
  item: Item | null = null;
  orderQuantity: number = 1;
  loading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private itemService: ItemService,
    public cartService: CartService,
    public favoritesService: FavoritesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadItem(id);
    }
  }

  loadItem(id: string): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.itemService.getItemById(id).subscribe({
      next: (res) => {
        if (res.success) {
          this.item = res.data;
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading item:', err);
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  increaseQty(): void {
    this.orderQuantity++;
  }

  decreaseQty(): void {
    if (this.orderQuantity > 1) {
      this.orderQuantity--;
    }
  }

  addToCart(): void {
    if (this.item) {
      this.cartService.addToCart(this.item, this.orderQuantity);
    }
  }

  toggleFavorite(): void {
    if (this.item) {
      this.favoritesService.toggleFavorite(this.item);
    }
  }

  getCategoryName(cat: Category | { _id: string; name: string } | string): string {
    if (typeof cat === 'object' && cat && cat.name) return cat.name;
    return 'General';
  }
}

