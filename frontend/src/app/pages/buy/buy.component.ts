import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-buy',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="buy-page">
      <div class="container">
        <!-- If order completed successfully -->
        @if (completedOrder) {
          <div class="order-success-card card">
            <div class="success-icon-wrap">
              <i class="fa-solid fa-circle-check"></i>
            </div>
            <span class="status-pill">Order Status: Opened</span>
            <h1 class="success-title">Thank You For Your Order!</h1>
            <p class="success-subtitle">
              Your order #<strong>{{ completedOrder._id }}</strong> has been placed successfully.
            </p>

            <div class="phone-call-box">
              <i class="fa-solid fa-phone-volume phone-big-icon"></i>
              <div>
                <h3>Phone Call Confirmation & Delivery</h3>
                <p>
                  As per our store policy, our representative will contact you via phone call at
                  <strong>{{ completedOrder.customer.phone }}</strong> shortly to verify your order details,
                  address, and schedule your cash-on-delivery shipment.
                </p>
              </div>
            </div>

            <div class="order-summary-box">
              <div class="box-row">
                <span>Customer Name:</span>
                <strong>{{ completedOrder.customer.fullName }}</strong>
              </div>
              <div class="box-row">
                <span>Delivery Address:</span>
                <strong>{{ completedOrder.customer.address }}</strong>
              </div>
              <div class="box-row">
                <span>Total Amount:</span>
                <strong class="price-green">\${{ completedOrder.totalAmount | number:'1.2-2' }}</strong>
              </div>
            </div>

            <div class="success-actions">
              <a routerLink="/" class="btn btn-primary btn-lg">
                <i class="fa-solid fa-arrow-left"></i>
                <span>Return to Store</span>
              </a>
            </div>
          </div>
        } @else {
          <!-- Checkout Process -->
          <div class="page-header">
            <h1 class="page-title">Complete Your Purchase</h1>
            <p class="page-subtitle">Confirm your delivery details to place your phone-verified order</p>
          </div>

          @if (cartService.cartItems().length === 0) {
            <div class="empty-state card">
              <i class="fa-solid fa-cart-shopping empty-icon"></i>
              <h3>Your cart is empty</h3>
              <p>Please add products to your cart before proceeding to checkout.</p>
              <a routerLink="/" class="btn btn-primary mt-3">Browse Products</a>
            </div>
          } @else {
            <div class="buy-layout">
              <!-- Customer Details Form -->
              <div class="checkout-form-column">
                <div class="form-card card">
                  <div class="card-header-styled">
                    <i class="fa-solid fa-address-card"></i>
                    <h2>Customer & Delivery Details</h2>
                  </div>

                  <!-- Delivery Notice Banner -->
                  <div class="info-banner">
                    <i class="fa-solid fa-circle-info"></i>
                    <div>
                      <strong>Buy & Delivery Process:</strong>
                      <span>Payment and delivery are handled via phone calls upon order dispatch.</span>
                    </div>
                  </div>

                  @if (errorMessage) {
                    <div class="alert-error">
                      <i class="fa-solid fa-triangle-exclamation"></i>
                      <span>{{ errorMessage }}</span>
                    </div>
                  }
                  @if (paymentCancelled) {
                    <div class="alert-error">
                      <i class="fa-solid fa-circle-xmark"></i>
                      <span>Payment cancelled. Your cart is still saved and you can try again.</span>
                    </div>
                  }

                  <form (ngSubmit)="submitOrder()" class="checkout-form">
                    <!-- Full Name -->
                    <div class="form-group">
                      <label class="form-label" for="fullName">
                        Full Name <span class="required">*</span>
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        [(ngModel)]="customer.fullName"
                        required
                        placeholder="e.g. John Doe"
                        class="form-control"
                      />
                    </div>

                    <!-- Phone Number -->
                    <div class="form-group">
                      <label class="form-label" for="phone">
                        Phone Number (For Call & Delivery) <span class="required">*</span>
                      </label>
                      <div class="input-with-icon">
                        <i class="fa-solid fa-phone"></i>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          [(ngModel)]="customer.phone"
                          required
                          placeholder="e.g. +1 555-0199 or 01012345678"
                          class="form-control pl-icon"
                        />
                      </div>
                      <small class="form-hint">Our sales team will call this number to confirm delivery.</small>
                    </div>

                    <!-- Email Address -->
                    <div class="form-group">
                      <label class="form-label" for="email">
                        Email Address <span class="required">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        [(ngModel)]="customer.email"
                        required
                        email
                        placeholder="e.g. name@example.com"
                        class="form-control"
                      />
                    </div>

                    <!-- Delivery Address -->
                    <div class="form-group">
                      <label class="form-label" for="address">
                        Full Delivery Address <span class="required">*</span>
                      </label>
                      <textarea
                        id="address"
                        name="address"
                        rows="3"
                        [(ngModel)]="customer.address"
                        required
                        placeholder="Street, Building No, Apartment, City, State"
                        class="form-control"
                      ></textarea>
                    </div>

                    <!-- Order Notes -->
                    <div class="form-group">
                      <label class="form-label" for="customerNotes">
                        Order Notes (Optional)
                      </label>
                      <textarea
                        id="customerNotes"
                        name="customerNotes"
                        rows="2"
                        [(ngModel)]="customer.customerNotes"
                        placeholder="Any special instructions for phone call or delivery..."
                        class="form-control"
                      ></textarea>
                    </div>

                    <div class="form-group">
                      <label class="form-label">Payment Method</label>
                      <div class="payment-options">
                        <label class="payment-option" [class.selected]="paymentMethod === 'stripe'">
                          <input type="radio" name="paymentMethod" value="stripe" [(ngModel)]="paymentMethod" />
                          <i class="fa-brands fa-cc-stripe"></i>
                          <span><strong>Pay with Stripe</strong><small>Secure hosted card checkout</small></span>
                        </label>
                        <label class="payment-option" [class.selected]="paymentMethod === 'cod'">
                          <input type="radio" name="paymentMethod" value="cod" [(ngModel)]="paymentMethod" />
                          <i class="fa-solid fa-money-bill-wave"></i>
                          <span><strong>Cash on Delivery</strong><small>Phone confirmation required</small></span>
                        </label>
                      </div>
                    </div>

                    <button
                      type="submit"
                      [disabled]="submitting"
                      class="btn btn-primary btn-lg submit-order-btn"
                    >
                      @if (submitting) {
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <span>Processing Order...</span>
                      } @else {
                        <i class="fa-solid fa-check-to-slot"></i>
                        <span>{{ paymentMethod === 'stripe' ? 'Continue to Secure Stripe Checkout' : 'Confirm & Place Order' }}</span>
                      }
                    </button>
                  </form>
                </div>
              </div>

              <!-- Order Summary Sidebar -->
              <div class="order-preview-column">
                <div class="preview-card card">
                  <h3>Order Review</h3>

                  <div class="items-mini-list">
                    @for (ci of cartService.cartItems(); track ci.item._id) {
                      <div class="mini-item">
                        <img
                          [src]="ci.item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&auto=format&fit=crop&q=80'"
                          [alt]="ci.item.name"
                          class="mini-thumb"
                        />
                        <div class="mini-details">
                          <span class="mini-name">{{ ci.item.name }}</span>
                          <span class="mini-qty">Qty: {{ ci.quantity }} &times; \${{ ci.item.price | number:'1.2-2' }}</span>
                        </div>
                        <div class="mini-subtotal">
                          \${{ (ci.item.price * ci.quantity) | number:'1.2-2' }}
                        </div>
                      </div>
                    }
                  </div>

                  <div class="calc-divider"></div>

                  <div class="calc-row">
                    <span>Subtotal:</span>
                    <span>\${{ cartService.totalAmount() | number:'1.2-2' }}</span>
                  </div>
                  <div class="calc-row">
                    <span>Payment / Delivery:</span>
                    <span class="green-text">Phone Call / COD</span>
                  </div>

                  <div class="calc-divider"></div>

                  <div class="calc-row total-calc-row">
                    <span>Total:</span>
                    <span class="big-total">\${{ cartService.totalAmount() | number:'1.2-2' }}</span>
                  </div>
                </div>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .buy-page {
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
    .buy-layout {
      display: grid;
      grid-template-columns: 1.8fr 1.2fr;
      gap: 2.5rem;
      align-items: start;
    }
    .form-card {
      padding: 2.25rem;
      border-radius: var(--radius-xl);
    }
    .card-header-styled {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--gray-200);
    }
    .card-header-styled i {
      font-size: 1.5rem;
      color: var(--primary);
    }
    .card-header-styled h2 {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--gray-900);
    }
    .info-banner {
      display: flex;
      align-items: flex-start;
      gap: 0.85rem;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: var(--radius-md);
      padding: 1rem;
      margin-bottom: 1.75rem;
      color: #1e40af;
      font-size: 0.9rem;
    }
    .info-banner i {
      font-size: 1.2rem;
      margin-top: 2px;
    }
    .alert-error {
      background: var(--danger-light);
      color: #b91c1c;
      border: 1px solid #fecaca;
      border-radius: var(--radius-md);
      padding: 0.85rem 1rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.65rem;
      font-size: 0.9rem;
    }
    .required {
      color: var(--danger);
    }
    .input-with-icon {
      position: relative;
    }
    .input-with-icon i {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--gray-400);
      font-size: 0.95rem;
    }
    .pl-icon {
      padding-left: 2.75rem !important;
    }
    .form-hint {
      display: block;
      font-size: 0.785rem;
      color: var(--gray-500);
      margin-top: 0.35rem;
    }
    .submit-order-btn {
      width: 100%;
      margin-top: 1rem;
      padding: 1rem;
    }
    .payment-options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .payment-option {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      border: 1px solid var(--gray-200);
      border-radius: var(--radius-md);
      padding: 0.85rem;
      cursor: pointer;
    }
    .payment-option.selected {
      border-color: var(--primary);
      background: #eef2ff;
    }
    .payment-option input {
      accent-color: var(--primary);
    }
    .payment-option i {
      font-size: 1.25rem;
      color: var(--primary);
    }
    .payment-option span {
      display: flex;
      flex-direction: column;
    }
    .payment-option small {
      color: var(--gray-500);
      margin-top: 0.15rem;
    }
    .preview-card {
      padding: 2rem;
      border-radius: var(--radius-xl);
      position: sticky;
      top: 96px;
    }
    .preview-card h3 {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 1.25rem;
    }
    .items-mini-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      max-height: 320px;
      overflow-y: auto;
      padding-right: 0.5rem;
    }
    .mini-item {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    .mini-thumb {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      object-fit: cover;
      background: var(--gray-100);
    }
    .mini-details {
      flex: 1;
    }
    .mini-name {
      display: block;
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--gray-900);
      line-height: 1.3;
    }
    .mini-qty {
      font-size: 0.8rem;
      color: var(--gray-500);
    }
    .mini-subtotal {
      font-weight: 700;
      font-size: 0.95rem;
      color: var(--gray-800);
    }
    .calc-divider {
      height: 1px;
      background: var(--gray-200);
      margin: 1.25rem 0;
    }
    .calc-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.925rem;
      color: var(--gray-600);
      margin-bottom: 0.75rem;
    }
    .green-text {
      color: var(--success);
      font-weight: 600;
    }
    .total-calc-row {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--gray-900);
      margin-top: 0.5rem;
    }
    .big-total {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--primary);
    }
    /* Success State */
    .order-success-card {
      max-width: 680px;
      margin: 2rem auto;
      padding: 3.5rem 2.5rem;
      text-align: center;
      border-radius: var(--radius-xl);
    }
    .success-icon-wrap {
      width: 80px;
      height: 80px;
      border-radius: var(--radius-full);
      background: var(--success-light);
      color: var(--success);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 3rem;
      margin: 0 auto 1.5rem;
    }
    .status-pill {
      display: inline-block;
      padding: 0.3rem 0.85rem;
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fde68a;
      border-radius: var(--radius-full);
      font-weight: 700;
      font-size: 0.8rem;
      margin-bottom: 1rem;
      text-transform: uppercase;
    }
    .success-title {
      font-size: 2.25rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 0.5rem;
    }
    .success-subtitle {
      color: var(--gray-600);
      font-size: 1.05rem;
      margin-bottom: 2rem;
    }
    .phone-call-box {
      display: flex;
      align-items: flex-start;
      gap: 1.25rem;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: var(--radius-lg);
      padding: 1.5rem;
      text-align: left;
      margin-bottom: 2rem;
    }
    .phone-big-icon {
      font-size: 2rem;
      color: var(--success);
      margin-top: 4px;
    }
    .phone-call-box h3 {
      font-size: 1.15rem;
      font-weight: 800;
      color: #14532d;
      margin-bottom: 0.4rem;
    }
    .phone-call-box p {
      color: #166534;
      font-size: 0.925rem;
      line-height: 1.6;
      margin: 0;
    }
    .order-summary-box {
      background: var(--gray-50);
      border: 1px solid var(--gray-200);
      border-radius: var(--radius-lg);
      padding: 1.25rem 1.75rem;
      margin-bottom: 2.5rem;
      text-align: left;
    }
    .box-row {
      display: flex;
      justify-content: space-between;
      padding: 0.5rem 0;
      font-size: 0.95rem;
      color: var(--gray-600);
      border-bottom: 1px dashed var(--gray-200);
    }
    .box-row:last-child {
      border-bottom: none;
    }
    .price-green {
      color: var(--success);
      font-size: 1.2rem;
    }
    @media (max-width: 860px) {
      .buy-layout {
        grid-template-columns: 1fr;
      }
      .preview-card { position: static; }
    }
  `]
})
export class BuyComponent implements OnInit {
  customer = {
    fullName: '',
    phone: '',
    email: '',
    address: '',
    customerNotes: ''
  };

  submitting: boolean = false;
  errorMessage: string = '';
  completedOrder: Order | null = null;
  paymentMethod: 'cod' | 'stripe' = 'stripe';
  paymentCancelled: boolean = false;

  constructor(
    public cartService: CartService,
    private orderService: OrderService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const sessionId = params.get('session_id');
      const orderId = params.get('orderId');
      if (params.get('cancelled') === 'true') {
        this.paymentCancelled = true;
        this.cdr.markForCheck();
        return;
      }
      if (sessionId && orderId) this.verifyStripeReturn(orderId, sessionId);
    });
  }

  private verifyStripeReturn(orderId: string, sessionId: string): void {
    this.submitting = true;
    this.orderService.verifyPayment(orderId, sessionId).subscribe({
      next: (res) => {
        if (res.success) {
          this.completedOrder = res.data.order;
          this.cartService.clearCart();
          this.paymentCancelled = false;
        }
        this.submitting = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Unable to verify this Stripe payment.';
        this.submitting = false;
        this.cdr.markForCheck();
      }
    });
  }

  submitOrder(): void {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.customer.fullName.trim() || !this.customer.phone.trim() || !this.customer.email.trim() || !this.customer.address.trim()) {
      this.errorMessage = 'Please complete all required fields (Name, Phone, Email, and Address).';
      this.cdr.markForCheck();
      return;
    }
    if (!emailPattern.test(this.customer.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      this.cdr.markForCheck();
      return;
    }

    if (this.cartService.cartItems().length === 0) {
      this.errorMessage = 'Your cart is empty.';
      this.cdr.markForCheck();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    const payload = {
      customer: {
        fullName: this.customer.fullName.trim(),
        phone: this.customer.phone.trim(),
        email: this.customer.email.trim().toLowerCase(),
        address: this.customer.address.trim(),
        customerNotes: this.customer.customerNotes.trim()
      },
      items: this.cartService.cartItems().map((ci) => ({
        itemId: ci.item._id,
        quantity: ci.quantity
      })),
      paymentMethod: this.paymentMethod,
      successUrl: `${window.location.origin}/buy?orderId={ORDER_ID}&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${window.location.origin}/buy?orderId={ORDER_ID}&cancelled=true`
    };

    this.orderService.createOrder(payload).subscribe({
      next: (res) => {
        if (res.success) {
          if (this.paymentMethod === 'stripe' && res.checkoutUrl) {
            window.location.href = res.checkoutUrl;
            return;
          }
          this.completedOrder = res.data;
          this.cartService.clearCart(); // Clear cart in LocalStorage
        }
        this.submitting = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Order creation error:', err);
        this.errorMessage = err.error?.message || 'Failed to place order. Please check your data and try again.';
        this.submitting = false;
        this.cdr.markForCheck();
      }
    });
  }
}
