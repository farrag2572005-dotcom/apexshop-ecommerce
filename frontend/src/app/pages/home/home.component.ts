import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ItemService } from '../../core/services/item.service';
import { CategoryService } from '../../core/services/category.service';
import { CartService } from '../../core/services/cart.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { Item } from '../../core/models/item.model';
import { Category } from '../../core/models/category.model';
import { LanguageService } from '../../core/services/language.service';
import { DataRefreshService } from '../../core/services/data-refresh.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="home-page">
      <!-- Hero Banner -->
      <section class="hero-section">
        <div class="container hero-container">
          <div class="hero-content">
            <span class="hero-tag">Premium Collection 2026</span>
            <h1 class="hero-title">Discover Quality Products Curated For You</h1>
            <p class="hero-subtitle">
              Seamless shopping with fast phone-call order confirmation and doorstep delivery.
            </p>
            
            <!-- Search bar -->
            <div class="search-box">
              <i class="fa-solid fa-magnifying-glass search-icon"></i>
              <input
                type="text"
                [(ngModel)]="searchQuery"
                (input)="filterItems()"
                placeholder="Search products by name..."
                class="search-input"
              />
              @if (searchQuery) {
                <button (click)="clearSearch()" class="clear-btn">
                  <i class="fa-solid fa-xmark"></i>
                </button>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- Main Shop Area -->
      <section class="shop-section">
        <div class="container">
          <!-- Categories Filter Bar -->
          <div class="categories-bar">
            <button
              (click)="selectCategory('')"
              [class.active]="selectedCategoryId === ''"
              class="cat-chip"
            >
              <i class="fa-solid fa-border-all"></i>
              <span>All Categories</span>
            </button>
            @for (cat of categories; track cat._id) {
              <button
                (click)="selectCategory(cat._id)"
                [class.active]="selectedCategoryId === cat._id"
                class="cat-chip"
              >
                <span>{{ cat.name }}</span>
              </button>
            }
          </div>

          <!-- Section Title & Count -->
          <div class="items-header">
            <div>
              <h2 class="section-title">Explore Items</h2>
              <p class="section-subtitle">Showing {{ filteredItems.length }} available products</p>
            </div>
          </div>

          <!-- Items Grid -->
          @if (loading) {
            <div class="loading-state">
              <i class="fa-solid fa-spinner fa-spin"></i>
              <p>Loading items...</p>
            </div>
          } @else if (filteredItems.length === 0) {
            <div class="empty-state">
              <i class="fa-solid fa-box-open empty-icon"></i>
              <h3>No items found</h3>
              <p>Try searching with another keyword or select a different category.</p>
              <button (click)="resetFilters()" class="btn btn-secondary mt-2">Reset Filters</button>
            </div>
          } @else {
            <div class="items-grid">
              @for (item of filteredItems; track item._id) {
                <div class="product-card card">
                  <div class="card-image-wrap">
                    <img
                      [src]="item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80'"
                      [alt]="languageService.translate(item.name)"
                      class="card-img"
                    />
                    
                    <!-- Favorite Button -->
                    <button
                      (click)="toggleFavorite(item)"
                      [class.favorited]="favoritesService.isFavorite(item._id)"
                      class="fav-btn"
                      title="Toggle Favorite"
                    >
                      <i class="fa-solid fa-heart"></i>
                    </button>

                    <!-- In Stock indicator (exact quantity is hidden from public) -->
                    <span class="stock-badge">
                      <i class="fa-solid fa-check"></i> In Stock
                    </span>
                  </div>

                  <div class="card-body">
                    <div class="category-name">
                      {{ getCategoryName(item.category) }}
                    </div>
                    <h3 class="product-title" [title]="item.name">
                      <a [routerLink]="['/item', item._id]">{{ languageService.translate(item.name) }}</a>
                    </h3>
                    <p class="product-desc">{{ languageService.translate(item.description) }}</p>

                    <div class="card-footer-row">
                      <div class="price-wrap">
                        <span class="currency">$</span>
                        <span class="price-val">{{ item.price | number:'1.2-2' }}</span>
                      </div>

                      <div class="action-buttons">
                        <a [routerLink]="['/item', item._id]" class="btn btn-secondary btn-sm" title="View Details">
                          <i class="fa-solid fa-eye"></i>
                        </a>
                        <button (click)="addToCart(item)" class="btn btn-primary btn-sm">
                          <i class="fa-solid fa-cart-plus"></i>
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    .hero-section {
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%);
      color: #fff;
      padding: 4.5rem 0 4rem;
      position: relative;
      overflow: hidden;
    }
    .hero-container {
      position: relative;
      z-index: 2;
    }
    .hero-content {
      max-width: 680px;
    }
    .hero-tag {
      display: inline-block;
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(8px);
      padding: 0.35rem 0.85rem;
      border-radius: var(--radius-full);
      font-size: 0.825rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      margin-bottom: 1.25rem;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    .hero-title {
      font-size: 2.75rem;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 1rem;
      letter-spacing: -0.02em;
    }
    .hero-subtitle {
      font-size: 1.15rem;
      color: #c7d2fe;
      margin-bottom: 2rem;
      line-height: 1.6;
    }
    .search-box {
      position: relative;
      max-width: 540px;
    }
    .search-icon {
      position: absolute;
      left: 1.25rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--gray-400);
      font-size: 1.1rem;
    }
    .search-input {
      width: 100%;
      padding: 1rem 3rem 1rem 3.25rem;
      border-radius: var(--radius-full);
      border: none;
      font-size: 1rem;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
      outline: none;
      color: var(--gray-800);
    }
    .clear-btn {
      position: absolute;
      right: 1.25rem;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--gray-400);
      cursor: pointer;
      font-size: 1rem;
    }
    .clear-btn:hover {
      color: var(--gray-700);
    }
    .shop-section {
      padding: 3rem 0;
    }
    .categories-bar {
      display: flex;
      gap: 0.75rem;
      overflow-x: auto;
      padding-bottom: 1rem;
      margin-bottom: 2.5rem;
      scrollbar-width: none;
    }
    .categories-bar::-webkit-scrollbar {
      display: none;
    }
    .cat-chip {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem 1.25rem;
      background: #fff;
      border: 1px solid var(--gray-200);
      border-radius: var(--radius-full);
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--gray-700);
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
    }
    .cat-chip:hover {
      border-color: var(--primary);
      color: var(--primary);
    }
    .cat-chip.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
      box-shadow: 0 4px 10px rgba(var(--primary-rgb), 0.25);
    }
    .items-header {
      margin-bottom: 2rem;
    }
    .section-title {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--gray-900);
    }
    .section-subtitle {
      color: var(--gray-500);
      font-size: 0.95rem;
      margin-top: 0.25rem;
    }
    .items-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 1.75rem;
    }
    .product-card {
      display: flex;
      flex-direction: column;
      border-radius: var(--radius-lg);
      background: #fff;
      border: 1px solid var(--gray-200);
      transition: transform 0.2s, box-shadow 0.2s;
      overflow: hidden;
    }
    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }
    .card-image-wrap {
      position: relative;
      height: 220px;
      background: var(--gray-100);
      overflow: hidden;
    }
    .card-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }
    .product-card:hover .card-img {
      transform: scale(1.05);
    }
    .fav-btn {
      position: absolute;
      top: 0.85rem;
      right: 0.85rem;
      width: 36px;
      height: 36px;
      border-radius: var(--radius-full);
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(4px);
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--gray-400);
      font-size: 1.05rem;
      cursor: pointer;
      transition: all 0.2s;
      box-shadow: var(--shadow-sm);
    }
    .fav-btn:hover {
      transform: scale(1.1);
      color: #ec4899;
    }
    .fav-btn.favorited {
      color: #ec4899;
      background: #fff;
    }
    .stock-badge {
      position: absolute;
      bottom: 0.85rem;
      left: 0.85rem;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(4px);
      padding: 0.2rem 0.6rem;
      border-radius: var(--radius-full);
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--success);
      display: flex;
      align-items: center;
      gap: 0.3rem;
    }
    .card-body {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .category-name {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--primary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.35rem;
    }
    .product-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: 0.5rem;
      line-height: 1.35;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .product-title a:hover {
      color: var(--primary);
    }
    .product-desc {
      font-size: 0.875rem;
      color: var(--gray-500);
      margin-bottom: 1.25rem;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
    }
    .card-footer-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid var(--gray-100);
      padding-top: 1rem;
    }
    .price-wrap {
      display: flex;
      align-items: baseline;
      color: var(--gray-900);
    }
    .currency {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--primary);
      margin-right: 2px;
    }
    .price-val {
      font-size: 1.35rem;
      font-weight: 800;
    }
    .action-buttons {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .loading-state, .empty-state {
      text-align: center;
      padding: 4rem 1rem;
      color: var(--gray-500);
    }
    .loading-state i {
      font-size: 2.5rem;
      color: var(--primary);
      margin-bottom: 1rem;
    }
    .empty-icon {
      font-size: 3.5rem;
      color: var(--gray-300);
      margin-bottom: 1rem;
    }
    @media (max-width: 768px) {
      .hero-title { font-size: 2rem; }
    }
  `]
})
export class HomeComponent implements OnInit, OnDestroy {
  items: Item[] = [];
  filteredItems: Item[] = [];
  categories: Category[] = [];
  selectedCategoryId: string = '';
  searchQuery: string = '';
  loading: boolean = true;
  private refreshSubscription?: Subscription;

  constructor(
    private itemService: ItemService,
    private categoryService: CategoryService,
    public cartService: CartService,
    public favoritesService: FavoritesService,
    private cdr: ChangeDetectorRef,
    public languageService: LanguageService,
    private dataRefresh: DataRefreshService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadItems();
    this.refreshSubscription = this.dataRefresh.changes.subscribe(() => {
      this.loadCategories();
      this.loadItems();
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        if (res.success) {
          this.categories = res.data;
          this.cdr.markForCheck();
        }
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
        this.cdr.markForCheck();
      }
    });
  }

  loadItems(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.itemService.getItems().subscribe({
      next: (res) => {
        if (res.success) {
          this.items = res.data;
          this.filterItems();
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error fetching items:', err);
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  selectCategory(categoryId: string): void {
    this.selectedCategoryId = categoryId;
    this.filterItems();
  }

  filterItems(): void {
    let list = this.items;

    if (this.selectedCategoryId) {
      list = list.filter((item) => {
        const catId = typeof item.category === 'object' ? item.category._id : item.category;
        return catId === this.selectedCategoryId;
      });
    }

    if (this.searchQuery && this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      list = list.filter((item) =>
        item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
      );
    }

    this.filteredItems = list;
    this.cdr.markForCheck();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.filterItems();
  }

  resetFilters(): void {
    this.selectedCategoryId = '';
    this.searchQuery = '';
    this.filterItems();
  }

  getCategoryName(cat: Category | { _id: string; name: string } | string): string {
    if (typeof cat === 'object' && cat && cat.name) return this.languageService.translate(cat.name);
    return 'General';
  }

  toggleFavorite(item: Item): void {
    this.favoritesService.toggleFavorite(item);
  }

  addToCart(item: Item): void {
    this.cartService.addToCart(item, 1);
  }
}
