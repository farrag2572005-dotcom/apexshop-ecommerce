import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService, CartItem } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="cart-page">
      <div class="container">
        <!-- Header -->
        <div class="page-header">
          <h1 class="page-title">Shopping Cart</h1>
          <p class="page-subtitle">Review your items before proceeding to checkout</p>
        </div>

        @if (cartService.cartItems().length === 0) {
          <div class="empty-cart card">
            <div class="cart-icon-circle">
              <i class="fa-solid fa-cart-shopping"></i>
            </div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any products to your cart yet.</p>
            <a routerLink="/" class="btn btn-primary btn-lg mt-3">
              <i class="fa-solid fa-bag-shopping"></i>
              <span>Start Shopping</span>
            </a>
          </div>
        } @else {
          <div class="cart-layout">
            <!-- Items Table/List -->
            <div class="cart-items-column">
              <div class="items-card card">
                <div class="cart-table-header">
                  <span>Product</span>
                  <span>Quantity</span>
                  <span>Subtotal</span>
                  <span>Action</span>
                </div>

                <div class="cart-items-list">
                  @for (ci of cartService.cartItems(); track ci.item._id) {
                    <div class="cart-item-row">
                      <!-- Product Info -->
                      <div class="item-info">
                        <img
                          [src]="ci.item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop&q=80'"
                          [alt]="ci.item.name"
                          class="item-thumb"
                        />
                        <div class="item-meta">
                          <h4 class="item-name">
                            <a [routerLink]="['/item', ci.item._id]">{{ ci.item.name }}</a>
                          </h4>
                          <span class="unit-price">\${{ ci.item.price | number:'1.2-2' }} each</span>
                        </div>
                      </div>

                      <!-- Quantity Stepper -->
                      <div class="item-qty">
                        <div class="stepper">
                          <button (click)="decreaseQty(ci)" class="step-btn">
                            <i class="fa-solid fa-minus"></i>
                          </button>
                          <span class="step-val">{{ ci.quantity }}</span>
                          <button (click)="increaseQty(ci)" class="step-btn">
                            <i class="fa-solid fa-plus"></i>
                          </button>
                        </div>
                      </div>

                      <!-- Subtotal -->
                      <div class="item-subtotal">
                        <strong>\${{ (ci.item.price * ci.quantity) | number:'1.2-2' }}</strong>
                      </div>

                      <!-- Remove -->
                      <div class="item-remove">
                        <button (click)="removeItem(ci.item._id)" class="remove-btn" title="Remove item">
                          <i class="fa-solid fa-trash-can"></i>
                        </button>
                      </div>
                    </div>
                  }
                </div>

                <div class="cart-card-footer">
                  <a routerLink="/" class="btn btn-secondary btn-sm">
                    <i class="fa-solid fa-arrow-left"></i>
                    <span>Continue Shopping</span>
                  </a>
                  <button (click)="clearCart()" class="btn btn-outline btn-sm">
                    <i class="fa-solid fa-trash-arrow-up"></i>
                    <span>Clear Cart</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Order Summary Column -->
            <div class="summary-column">
              <div class="summary-card card">
                <h3 class="summary-title">Order Summary</h3>

                <div class="summary-row">
                  <span>Total Items</span>
                  <span>{{ cartService.totalCount() }} units</span>
                </div>

                <div class="summary-row">
                  <span>Subtotal</span>
                  <span>\${{ cartService.totalAmount() | number:'1.2-2' }}</span>
                </div>

                <div class="summary-row">
                  <span>Delivery Confirmation</span>
                  <span class="free-tag">Phone Call</span>
                </div>

                <div class="summary-divider"></div>

                <div class="summary-row total-row">
                  <span>Estimated Total</span>
                  <span class="total-price">\${{ cartService.totalAmount() | number:'1.2-2' }}</span>
                </div>

                <!-- Call to action -->
                <a routerLink="/buy" class="btn btn-primary btn-lg checkout-btn">
                  <i class="fa-solid fa-shield-check"></i>
                  <span>Proceed to Buy</span>
                </a>

                <div class="security-note">
                  <i class="fa-solid fa-phone-volume"></i>
                  <span>No upfront payment required. You confirm order and pay cash upon phone delivery.</span>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .cart-page {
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
    .cart-layout {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 2.5rem;
      align-items: start;
    }
    .items-card {
      border-radius: var(--radius-xl);
      overflow: hidden;
    }
    .cart-table-header {
      display: grid;
      grid-template-columns: 3fr 1.5fr 1.5fr 0.8fr;
      padding: 1.15rem 1.75rem;
      background: var(--gray-50);
      border-bottom: 1px solid var(--gray-200);
      font-weight: 700;
      font-size: 0.85rem;
      color: var(--gray-600);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .cart-items-list {
      display: flex;
      flex-direction: column;
    }
    .cart-item-row {
      display: grid;
      grid-template-columns: 3fr 1.5fr 1.5fr 0.8fr;
      align-items: center;
      padding: 1.5rem 1.75rem;
      border-bottom: 1px solid var(--gray-200);
    }
    .cart-item-row:last-child {
      border-bottom: none;
    }
    .item-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .item-thumb {
      width: 64px;
      height: 64px;
      border-radius: var(--radius-md);
      object-fit: cover;
      background: var(--gray-100);
    }
    .item-name {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: 0.25rem;
    }
    .item-name a:hover {
      color: var(--primary);
    }
    .unit-price {
      font-size: 0.85rem;
      color: var(--gray-500);
    }
    .stepper {
      display: inline-flex;
      align-items: center;
      background: var(--gray-100);
      border-radius: var(--radius-md);
      padding: 0.2rem;
    }
    .step-btn {
      width: 28px;
      height: 28px;
      border-radius: var(--radius-sm);
      border: none;
      background: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      color: var(--gray-700);
      cursor: pointer;
      box-shadow: var(--shadow-sm);
    }
    .step-val {
      width: 32px;
      text-align: center;
      font-weight: 700;
      font-size: 0.9rem;
    }
    .item-subtotal strong {
      font-size: 1.05rem;
      color: var(--gray-900);
    }
    .remove-btn {
      background: none;
      border: none;
      color: var(--gray-400);
      font-size: 1.1rem;
      cursor: pointer;
      transition: color 0.15s;
    }
    .remove-btn:hover {
      color: var(--danger);
    }
    .cart-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem 1.75rem;
      background: var(--gray-50);
      border-top: 1px solid var(--gray-200);
    }
    .summary-card {
      padding: 2rem;
      border-radius: var(--radius-xl);
      background: #fff;
      position: sticky;
      top: 96px;
    }
    .summary-title {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 1.5rem;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      font-size: 0.95rem;
      color: var(--gray-600);
    }
    .free-tag {
      font-weight: 700;
      color: var(--success);
      background: var(--success-light);
      padding: 0.2rem 0.5rem;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
    }
    .summary-divider {
      height: 1px;
      background: var(--gray-200);
      margin: 1.5rem 0;
    }
    .total-row {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: 1.75rem;
    }
    .total-price {
      font-size: 1.6rem;
      font-weight: 800;
      color: var(--primary);
    }
    .checkout-btn {
      width: 100%;
      margin-bottom: 1.25rem;
    }
    .security-note {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      font-size: 0.8rem;
      color: var(--gray-500);
      line-height: 1.4;
    }
    .security-note i {
      color: var(--primary);
      margin-top: 2px;
    }
    .empty-cart {
      text-align: center;
      padding: 4.5rem 2rem;
      max-width: 560px;
      margin: 2rem auto;
      border-radius: var(--radius-xl);
    }
    .cart-icon-circle {
      width: 72px;
      height: 72px;
      border-radius: var(--radius-full);
      background: var(--primary-light);
      color: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      margin: 0 auto 1.5rem;
    }
    .empty-cart h2 {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--gray-800);
      margin-bottom: 0.5rem;
    }
    .empty-cart p {
      color: var(--gray-500);
      max-width: 400px;
      margin: 0 auto 1.5rem;
    }
    @media (max-width: 860px) {
      .cart-layout {
        grid-template-columns: 1fr;
      }
      .cart-table-header { display: none; }
      .cart-item-row {
        grid-template-columns: 1fr;
        gap: 1rem;
      }
      .summary-card { position: static; }
    }
  `]
})
export class CartComponent implements OnInit, OnDestroy {
  private cartSyncTimer: ReturnType<typeof window.setInterval> | undefined;

  constructor(
    public cartService: CartService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cartSyncTimer = window.setInterval(() => this.syncCartDom(), 250);
  }

  ngOnDestroy(): void {
    if (this.cartSyncTimer !== undefined) {
      window.clearInterval(this.cartSyncTimer);
    }
  }

  private syncCartDom(): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem('ecommerce_cart_items') || '[]') as {
        item: { price?: number };
        quantity: number;
      }[];
      const rows = document.querySelectorAll('.cart-item-row');
      rows.forEach((row, index) => {
        const entry = saved[index];
        if (!entry) {
          return;
        }
        const quantityElement = row.querySelector('.step-val');
        const subtotalElement = row.querySelector('.item-subtotal strong');
        if (quantityElement) {
          quantityElement.textContent = String(entry.quantity);
        }
        if (subtotalElement) {
          subtotalElement.textContent = `$${((entry.item.price || 0) * entry.quantity).toFixed(2)}`;
        }
      });

      const totalCount = saved.reduce((sum, entry) => sum + entry.quantity, 0);
      const totalAmount = saved.reduce(
        (sum, entry) => sum + (entry.item.price || 0) * entry.quantity,
        0
      );
      const summaryRows = document.querySelectorAll('.summary-row span:last-child');
      if (summaryRows.length > 0) {
        summaryRows[0].textContent = `${totalCount} units`;
      }
      if (summaryRows.length > 1) {
        summaryRows[1].textContent = `$${totalAmount.toFixed(2)}`;
      }
      const totalElement = document.querySelector('.total-price');
      if (totalElement) {
        totalElement.textContent = `$${totalAmount.toFixed(2)}`;
      }
    } catch {
      // Keep the existing rendered state if storage is temporarily malformed.
    }
  }

  increaseQty(item: CartItem): void {
    item.quantity += 1;
    this.cartService.updateQuantity(item.item._id, item.quantity);
    this.cdr.detectChanges();
  }

  decreaseQty(item: CartItem): void {
    if (item.quantity <= 1) {
      this.removeItem(item.item._id);
      return;
    }
    item.quantity -= 1;
    this.cartService.updateQuantity(item.item._id, item.quantity);
    this.cdr.detectChanges();
  }

  removeItem(itemId: string): void {
    this.cartService.removeFromCart(itemId);
    this.cdr.detectChanges();
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.cdr.detectChanges();
  }
}
