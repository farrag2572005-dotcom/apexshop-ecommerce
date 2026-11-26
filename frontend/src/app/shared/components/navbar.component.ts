import { ChangeDetectorRef, Component, NgZone, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="navbar-wrapper">
      <div class="container navbar-container">
        <!-- Logo -->
        <a routerLink="/" class="brand-logo">
          <div class="logo-icon">
            <i class="fa-solid fa-bag-shopping"></i>
          </div>
          <span class="logo-text">Apex<span>Shop</span></span>
        </a>

        <!-- Navigation Links -->
        <nav class="nav-menu">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="nav-link">
            <i class="fa-solid fa-house"></i>
            <span>Home</span>
          </a>
          <a routerLink="/favorites" routerLinkActive="active" class="nav-link">
            <div class="badge-holder">
              <i class="fa-solid fa-heart"></i>

            </div>
            <span>Favorites</span>
          </a>
          <a routerLink="/cart" routerLinkActive="active" class="nav-link">
            <div class="badge-holder">
              <i class="fa-solid fa-cart-shopping"></i>
              @if (cartCount > 0) {
                <span class="count-badge cart-badge">{{ cartCount }}</span>
              }
            </div>
            <span>Cart</span>
          </a>
        </nav>

        <!-- Right Side / Manager Access -->
        <div class="header-actions">
          <button
            type="button"
            id="language-switch-button"
            class="language-switch"
            (click)="toggleLanguage()"
            [attr.aria-label]="languageService.language() === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'"
          >
            <i class="fa-solid fa-language"></i>
            <span>{{ languageService.buttonLabel() }}</span>
          </button>
          @if (authService.isAuthenticated()) {
            <a routerLink="/admin/dashboard" class="btn btn-outline btn-sm">
              <i class="fa-solid fa-chart-pie"></i>
              <span>Dashboard</span>
            </a>
          } @else {
            <a routerLink="/admin/login" class="manager-btn" title="Manager Portal Login">
              <i class="fa-solid fa-shield-halved"></i>
              <span>Manager</span>
            </a>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar-wrapper {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--gray-200);
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }
    .navbar-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 72px;
    }
    .brand-logo {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      text-decoration: none;
    }
    .logo-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 1.2rem;
      box-shadow: 0 4px 10px rgba(var(--primary-rgb), 0.3);
    }
    .logo-text {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--gray-900);
      letter-spacing: -0.02em;
    }
    .logo-text span {
      color: var(--primary);
    }
    .nav-menu {
      display: flex;
      align-items: center;
      gap: 2rem;
    }
    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      color: var(--gray-600);
      font-weight: 600;
      font-size: 0.95rem;
      transition: color 0.15s ease;
      position: relative;
      padding: 0.5rem 0;
    }
    .nav-link:hover, .nav-link.active {
      color: var(--primary);
    }
    .badge-holder {
      position: relative;
      display: inline-flex;
      align-items: center;
    }
    .count-badge {
      position: absolute;
      top: -8px;
      right: -9px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      margin-inline-start: 0;
      padding: 0 0.3rem;
      font-size: 0.75rem;
      font-weight: 700;
      border-radius: var(--radius-full);
      color: #fff;
      line-height: 1;
      text-align: center;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
    }
    .heart-badge {
      background: #ec4899;
    }
    .cart-badge {
      background: var(--primary);
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .language-switch {
      height: 36px;
      min-width: 42px;
      border: 1px solid var(--gray-200);
      border-radius: var(--radius-md);
      background: #fff;
      color: var(--gray-700);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      cursor: pointer;
      font-weight: 700;
    }
    .language-switch:hover {
      border-color: var(--primary);
      color: var(--primary);
    }
    .manager-btn {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--gray-500);
      padding: 0.45rem 0.85rem;
      border-radius: var(--radius-md);
      background: var(--gray-100);
      transition: all 0.2s;
    }
    .manager-btn:hover {
      background: var(--gray-200);
      color: var(--gray-800);
    }
    @media (max-width: 640px) {
      .logo-text span { display: inline; }
      .nav-menu { gap: 1rem; }
      .nav-link span { display: none; }
      .manager-btn span { display: none; }
    }
  `]
})
export class NavbarComponent implements OnDestroy {
  favoritesCount = 0;
  cartCount = 0;
  private countTimer: number | undefined;
  private favoritesChangedListener = () => {
    this.ngZone.run(() => {
      this.syncCounts();
      this.changeDetectorRef.detectChanges();
    });
  };

  constructor(
    public cartService: CartService,
    public favoritesService: FavoritesService,
    public authService: AuthService,
    public languageService: LanguageService,
    private ngZone: NgZone,
    private changeDetectorRef: ChangeDetectorRef
  ) {
    if (typeof window !== 'undefined') {
      this.syncCounts();
      window.addEventListener('apexshop-favorites-changed', this.favoritesChangedListener);
      this.countTimer = window.setInterval(() => {
        this.ngZone.run(() => this.syncCounts());
      }, 250);
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('apexshop-favorites-changed', this.favoritesChangedListener);
    }
    if (this.countTimer !== undefined) {
      window.clearInterval(this.countTimer);
    }
  }

  private syncCounts(): void {
    let favoritesCount = 0;
    let cartCount = 0;

    try {
      const favorites = JSON.parse(localStorage.getItem('ecommerce_favorites_items') || '[]');
      if (Array.isArray(favorites)) {
        favoritesCount = new Set(
          favorites
            .filter((item: { _id?: string }) => !!item?._id)
            .map((item: { _id: string }) => item._id)
        ).size;
      }
    } catch {}

    try {
      const cart = JSON.parse(localStorage.getItem('ecommerce_cart_items') || '[]');
      cartCount = Array.isArray(cart)
        ? cart.reduce((total: number, entry: { quantity?: number }) => total + (entry.quantity || 0), 0)
        : 0;
    } catch {}

    if (this.favoritesCount !== favoritesCount || this.cartCount !== cartCount) {
      this.favoritesCount = favoritesCount;
      this.cartCount = cartCount;
    }

    this.syncNavbarBadge('.nav-link[href="/favorites"] .badge-holder', '.heart-badge', favoritesCount, 'heart-badge');
    this.syncNavbarBadge('.nav-link[href="/cart"] .badge-holder', '.cart-badge', cartCount, 'cart-badge');
  }

  private syncNavbarBadge(holderSelector: string, badgeSelector: string, count: number, badgeClass: string): void {
    if (typeof document === 'undefined') return;
    const holder = document.querySelector(holderSelector);
    if (!holder) return;

    let badge = holder.querySelector(badgeSelector) as HTMLElement | null;
    if (count <= 0) {
      badge?.remove();
      return;
    }

    if (!badge) {
      badge = document.createElement('span');
      badge.className = `count-badge ${badgeClass}`;
      holder.appendChild(badge);
    }
    badge.style.display = 'inline-flex';
    badge.style.position = 'absolute';
    badge.style.top = '-8px';
    badge.style.right = '-9px';
    badge.style.alignItems = 'center';
    badge.style.justifyContent = 'center';
    badge.style.minWidth = '18px';
    badge.style.height = '18px';
    badge.style.marginInlineStart = '0';
    badge.style.padding = '0 0.35rem';
    badge.style.borderRadius = '9999px';
    badge.style.color = '#ffffff';
    badge.style.fontSize = '0.75rem';
    badge.style.fontWeight = '700';
    badge.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.12)';
    badge.style.backgroundColor = badgeClass === 'heart-badge' ? '#ec4899' : 'var(--primary)';
    if (badge.textContent !== String(count)) {
      badge.textContent = String(count);
    }
  }

  toggleLanguage(): void {
    this.languageService.toggleLanguage();
    setTimeout(() => {
      const buttonLabel = document.querySelector('#language-switch-button span');
      if (buttonLabel) buttonLabel.textContent = this.languageService.getSwitchButtonLabel();
    }, 0);
  }
}
