import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-wrapper">
      <!-- Sidebar -->
      <aside class="admin-sidebar" [class.mobile-open]="isMobileMenuOpen">
        <div class="sidebar-header">
          <div class="brand-box">
            <i class="fa-solid fa-shield-halved brand-icon"></i>
            <div>
              <span class="brand-title">ApexShop</span>
              <span class="role-badge">Manager Portal</span>
            </div>
          </div>
          <button class="mobile-close-btn" (click)="closeMobileMenu()" aria-label="Close menu">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <nav class="sidebar-nav">
          <div class="nav-section-title">Store Management</div>

          <a routerLink="/admin/dashboard" routerLinkActive="active" (click)="closeMobileMenu()" class="side-link">
            <i class="fa-solid fa-chart-pie"></i>
            <span>Dashboard</span>
          </a>

          <a routerLink="/admin/categories" routerLinkActive="active" (click)="closeMobileMenu()" class="side-link">
            <i class="fa-solid fa-tags"></i>
            <span>Categories</span>
          </a>

          <a routerLink="/admin/items" routerLinkActive="active" (click)="closeMobileMenu()" class="side-link">
            <i class="fa-solid fa-boxes-stacked"></i>
            <span>Items & Stock</span>
          </a>

          <a routerLink="/admin/orders" routerLinkActive="active" (click)="closeMobileMenu()" class="side-link">
            <i class="fa-solid fa-clipboard-list"></i>
            <span>Orders</span>
          </a>

          <div class="nav-section-title">Navigation</div>

          <a routerLink="/" target="_blank" class="side-link">
            <i class="fa-solid fa-arrow-up-right-from-square"></i>
            <span>Public Store</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="user-card">
            <div class="user-avatar">
              <i class="fa-solid fa-user-tie"></i>
            </div>
            <div class="user-info">
              <span class="user-name">{{ authService.currentUser()?.name || 'Store Manager' }}</span>
              <span class="user-role">Manager Role</span>
            </div>
          </div>

          <button (click)="logout()" class="logout-btn">
            <i class="fa-solid fa-arrow-right-from-bracket"></i>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <!-- Backdrop for mobile drawer -->
      @if (isMobileMenuOpen) {
        <div class="sidebar-backdrop" (click)="closeMobileMenu()"></div>
      }

      <!-- Main Content Area -->
      <main class="admin-main">
        <header class="admin-topbar">
          <div class="topbar-left">
            <button class="hamburger-btn" (click)="toggleMobileMenu()" aria-label="Open menu">
              <i class="fa-solid fa-bars"></i>
            </button>
            <div class="topbar-title">
              <span>Store Administration</span>
            </div>
          </div>

          <div class="topbar-actions">
            <button
              type="button"
              id="admin-language-switch-button"
              class="admin-language-switch"
              (click)="toggleLanguage()"
              [attr.aria-label]="languageService.language() === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'"
            >
              <i class="fa-solid fa-language"></i>
              <span class="lang-text">{{ languageService.buttonLabel() }}</span>
            </button>
            <a routerLink="/" class="btn btn-secondary btn-sm shop-btn">
              <i class="fa-solid fa-shop"></i> <span class="shop-btn-text">View Shop</span>
            </a>
          </div>
        </header>

        <div class="admin-content-area">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .admin-wrapper {
      display: flex;
      min-height: 100vh;
      background: var(--gray-100);
    }
    .admin-sidebar {
      width: 260px;
      background: #0f172a;
      color: #fff;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      border-right: 1px solid rgba(255, 255, 255, 0.05);
    }
    .sidebar-header {
      padding: 1.5rem 1.25rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .brand-box {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .brand-icon {
      font-size: 1.6rem;
      color: var(--primary);
    }
    .brand-title {
      display: block;
      font-size: 1.15rem;
      font-weight: 800;
      color: #fff;
    }
    .role-badge {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 600;
      background: rgba(var(--primary-rgb), 0.25);
      color: #a5b4fc;
      padding: 0.1rem 0.4rem;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .sidebar-nav {
      padding: 1.25rem 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      flex: 1;
    }
    .nav-section-title {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #64748b;
      font-weight: 700;
      padding: 0.75rem 0.75rem 0.35rem;
    }
    .side-link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.7rem 0.85rem;
      border-radius: var(--radius-md);
      color: #94a3b8;
      font-weight: 600;
      font-size: 0.9rem;
      transition: all 0.15s ease;
      text-decoration: none;
    }
    .side-link i {
      font-size: 1.1rem;
      width: 20px;
      text-align: center;
    }
    .side-link:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.05);
    }
    .side-link.active {
      background: var(--primary);
      color: #fff;
      box-shadow: 0 4px 12px rgba(var(--primary-rgb), 0.35);
    }
    .sidebar-footer {
      padding: 1.25rem;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(0, 0, 0, 0.2);
    }
    .user-card {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }
    .user-avatar {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-full);
      background: rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #cbd5e1;
    }
    .user-info {
      overflow: hidden;
    }
    .user-name {
      display: block;
      font-size: 0.875rem;
      font-weight: 700;
      color: #f1f5f9;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }
    .user-role {
      font-size: 0.75rem;
      color: #94a3b8;
    }
    .logout-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.6rem;
      border-radius: var(--radius-md);
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: transparent;
      color: #f87171;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s;
    }
    .logout-btn:hover {
      background: rgba(239, 68, 68, 0.15);
    }
    .admin-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
      min-width: 0;
      width: 100%;
    }
    .admin-topbar {
      height: 70px;
      background: #fff;
      border-bottom: 1px solid var(--gray-200);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
    }
    .topbar-title {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--gray-800);
    }
    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .admin-language-switch {
      height: 38px;
      min-width: 50px;
      border: 1px solid var(--gray-200);
      border-radius: var(--radius-md);
      background: #fff;
      color: var(--gray-700);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      cursor: pointer;
      font-weight: 700;
    }
    .admin-language-switch:hover {
      border-color: var(--primary);
      color: var(--primary);
    }
    .topbar-left {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    .hamburger-btn {
      display: none;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: 1px solid var(--gray-200);
      background: var(--gray-50);
      color: var(--gray-700);
      border-radius: var(--radius-md);
      font-size: 1.15rem;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .hamburger-btn:hover {
      background: var(--gray-100);
      color: var(--primary);
    }
    .mobile-close-btn {
      display: none;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      background: rgba(255, 255, 255, 0.08);
      color: #fff;
      border-radius: var(--radius-md);
      font-size: 1.1rem;
      cursor: pointer;
    }
    .sidebar-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(15, 23, 42, 0.6);
      backdrop-filter: blur(2px);
      z-index: 1040;
    }
    .admin-content-area {
      padding: 2rem;
      flex: 1;
      width: 100%;
      max-width: 1600px;
      margin: 0 auto;
      box-sizing: border-box;
    }
    @media (max-width: 768px) {
      .hamburger-btn {
        display: inline-flex;
      }
      .mobile-close-btn {
        display: inline-flex;
      }
      .sidebar-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .admin-sidebar {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        width: 280px;
        max-width: 85vw;
        height: 100vh;
        z-index: 1050;
        transform: translateX(-100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3);
      }
      .admin-sidebar.mobile-open {
        transform: translateX(0);
      }
      html[dir='rtl'] .admin-sidebar {
        left: auto;
        right: 0;
        transform: translateX(100%);
        box-shadow: -4px 0 24px rgba(0, 0, 0, 0.3);
      }
      html[dir='rtl'] .admin-sidebar.mobile-open {
        transform: translateX(0);
      }
      .admin-topbar {
        padding: 0 1rem;
        height: 60px;
      }
      .topbar-title span {
        font-size: 0.95rem;
      }
      .admin-content-area {
        padding: 1rem 0.85rem;
      }
    }
    @media (max-width: 480px) {
      .shop-btn-text {
        display: none;
      }
      .topbar-title span {
        display: none;
      }
    }
  `]
})
export class AdminLayoutComponent {
  isMobileMenuOpen: boolean = false;

  constructor(
    public authService: AuthService,
    public languageService: LanguageService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    this.cdr.detectChanges();
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
    this.cdr.detectChanges();
  }

  toggleLanguage(): void {
    this.languageService.toggleLanguage();
    this.cdr.detectChanges();
    setTimeout(() => {
      this.cdr.detectChanges();
      const buttonLabel = document.querySelector('#admin-language-switch-button');
      if (buttonLabel) {
        const textNodes = Array.from(buttonLabel.childNodes).filter((node) => node.nodeType === Node.TEXT_NODE);
        if (textNodes.length > 0) textNodes[textNodes.length - 1].textContent = this.languageService.getSwitchButtonLabel();
      }
    }, 0);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/admin/login']);
  }
}

