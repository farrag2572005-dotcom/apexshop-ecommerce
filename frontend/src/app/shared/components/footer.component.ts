import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <footer class="footer-wrapper">
      <div class="container footer-container">
        <!-- Brand & Info -->
        <div class="footer-col brand-col">
          <div class="footer-logo">
            <i class="fa-solid fa-bag-shopping"></i>
            <span>ApexShop</span>
          </div>
          <p class="footer-desc">
            Your destination for curated quality electronics, apparel, and lifestyle accessories.
          </p>
          <div class="phone-delivery-banner">
            <i class="fa-solid fa-phone-volume"></i>
            <div>
              <strong>Direct Phone Order & Delivery</strong>
              <p>All purchases are confirmed and dispatched via phone call.</p>
            </div>
          </div>
        </div>

        <!-- Links -->
        <div class="footer-col">
          <h4>Explore</h4>
          <ul>
            <li><a routerLink="/">Home Store</a></li>
            <li><a routerLink="/cart">Shopping Cart</a></li>
            <li><a routerLink="/favorites">Saved Favorites</a></li>
          </ul>
        </div>

        <!-- Management -->
        <div class="footer-col">
          <h4>Management</h4>
          <ul>
            <li><a routerLink="/admin/login">Manager Portal</a></li>
            <li><a routerLink="/admin/dashboard">Orders & Stock</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="container bottom-content">
          <p>&copy; 2026 ApexShop E-Commerce. All rights reserved. MEAN Stack MVC.</p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-wrapper {
      background: #ffffff;
      border-top: 1px solid var(--gray-200);
      margin-top: 4rem;
      padding-top: 3.5rem;
    }
    .footer-container {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 3rem;
      padding-bottom: 3rem;
    }
    .footer-logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 0.75rem;
    }
    .footer-logo i {
      color: var(--primary);
    }
    .footer-desc {
      color: var(--gray-500);
      font-size: 0.925rem;
      max-width: 380px;
      margin-bottom: 1.25rem;
      line-height: 1.6;
    }
    .phone-delivery-banner {
      display: flex;
      align-items: flex-start;
      gap: 0.85rem;
      background: var(--primary-light);
      border: 1px solid rgba(var(--primary-rgb), 0.15);
      border-radius: var(--radius-md);
      padding: 0.85rem 1rem;
      max-width: 420px;
    }
    .phone-delivery-banner i {
      font-size: 1.25rem;
      color: var(--primary);
      margin-top: 2px;
    }
    .phone-delivery-banner strong {
      display: block;
      color: var(--gray-900);
      font-size: 0.875rem;
    }
    .phone-delivery-banner p {
      font-size: 0.8rem;
      color: var(--gray-600);
      margin: 0;
    }
    .footer-col h4 {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: 1.25rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .footer-col ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .footer-col a {
      color: var(--gray-600);
      font-size: 0.9rem;
      transition: color 0.15s;
    }
    .footer-col a:hover {
      color: var(--primary);
    }
    .footer-bottom {
      border-top: 1px solid var(--gray-100);
      padding: 1.5rem 0;
      background: var(--gray-50);
    }
    .bottom-content {
      display: flex;
      justify-content: center;
      font-size: 0.85rem;
      color: var(--gray-500);
    }
    @media (max-width: 768px) {
      .footer-container {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
    }
  `]
})
export class FooterComponent {}

