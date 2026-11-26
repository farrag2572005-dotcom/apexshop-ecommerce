import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.model';
import { DataRefreshService } from '../../core/services/data-refresh.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-orders-page">
      <div class="page-top-bar">
        <div>
          <h1 class="page-title">Orders Management</h1>
          <p class="page-subtitle">
            Track customer orders, confirm deliveries via phone calls, update status & manage order notes
          </p>
        </div>

        <!-- Filter Tabs -->
        <div class="filter-tabs">
          <button
            (click)="setFilter('all')"
            [class.active]="currentFilter === 'all'"
            class="tab-btn"
          >
            All Orders
          </button>
          <button
            (click)="setFilter('opened')"
            [class.active]="currentFilter === 'opened'"
            class="tab-btn tab-opened"
          >
            <i class="fa-solid fa-clock"></i> Opened
          </button>
          <button
            (click)="setFilter('closed')"
            [class.active]="currentFilter === 'closed'"
            class="tab-btn tab-closed"
          >
            <i class="fa-solid fa-circle-check"></i> Closed
          </button>
        </div>
      </div>

      <!-- Phone Delivery Reminder -->
      <div class="phone-call-info-card">
        <i class="fa-solid fa-phone-volume"></i>
        <div>
          <strong>Phone Delivery Workflow:</strong>
          <span>Call customers with "Opened" orders to verify their address. Once delivered and collected, switch status to "Closed".</span>
        </div>
      </div>

      @if (alertMessage) {
        <div class="alert-box" [ngClass]="alertType === 'success' ? 'alert-success-box' : 'alert-error-box'">
          <i [class]="alertType === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'"></i>
          <span>{{ alertMessage }}</span>
        </div>
      }

      <!-- Orders Table -->
      @if (loading) {
        <div class="loading-state">
          <i class="fa-solid fa-spinner fa-spin"></i>
          <p>Loading orders list...</p>
        </div>
      } @else if (orders.length === 0) {
        <div class="empty-state card">
          <i class="fa-solid fa-clipboard-check"></i>
          <h3>No Orders Found</h3>
          <p>No orders match the selected filter ({{ currentFilter }}).</p>
        </div>
      } @else {
        <div class="table-container">
          <table class="custom-table responsive-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Customer Name</th>
                <th>Phone (Click to Call)</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Manager Notes</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (order of orders; track order._id) {
                <tr>
                  <td data-label="Order ID"><code>#{{ order._id.slice(-6) }}</code></td>
                  <td data-label="Date">{{ order.createdAt | date:'short' }}</td>
                  <td data-label="Customer Name"><strong>{{ order.customer.fullName }}</strong></td>
                  <td data-label="Phone">
                    <a [href]="'tel:' + order.customer.phone" class="phone-action-btn" title="Call customer">
                      <i class="fa-solid fa-phone"></i>
                      <span>{{ order.customer.phone }}</span>
                    </a>
                  </td>
                  <td data-label="Items">{{ order.items.length }} items</td>
                  <td data-label="Total"><strong>\${{ order.totalAmount | number:'1.2-2' }}</strong></td>
                  <td data-label="Payment">
                    <span class="badge" [class.badge-opened]="order.paymentStatus === 'pending'" [class.badge-closed]="order.paymentStatus === 'paid'">
                      {{ order.paymentMethod === 'stripe' ? 'Stripe' : 'COD' }}
                      · {{ order.paymentStatus || 'pending' }}
                    </span>
                  </td>
                  <td data-label="Status">
                    <span [class]="order.status === 'opened' ? 'badge badge-opened' : 'badge badge-closed'">
                      <i [class]="order.status === 'opened' ? 'fa-solid fa-clock' : 'fa-solid fa-check'"></i>
                      {{ order.status }}
                    </span>
                  </td>
                  <td data-label="Manager Notes">
                    <div class="note-cell-wrap">
                      <span class="notes-preview" [title]="getNoteText(order.managerNotes)">
                        {{ getNoteText(order.managerNotes) }}
                      </span>
                      @if (getNoteDate(order.managerNotes)) {
                        <small class="note-date-sub">{{ getNoteDate(order.managerNotes) | date:'short' }}</small>
                      }
                    </div>
                  </td>
                  <td data-label="Action" class="action-cell">
                    <button (click)="openOrderModal(order)" class="btn btn-secondary btn-sm action-btn">
                      <i class="fa-solid fa-eye"></i>
                      <span>View & Edit</span>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Order Details & Edit Modal -->
      @if (selectedOrder) {
        <div class="modal-backdrop" (click)="closeOrderModal()">
          <div class="modal-content modal-lg" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <div>
                <h3 class="modal-title">Order Details #{{ selectedOrder._id }}</h3>
                <span class="modal-date">Placed on {{ selectedOrder.createdAt | date:'medium' }}</span>
              </div>
              <button (click)="closeOrderModal()" class="close-x-btn">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div class="modal-body">
              <!-- Customer & Delivery Information -->
              <div class="detail-section">
                <h4 class="section-heading">
                  <i class="fa-solid fa-user"></i> Customer & Delivery Details
                </h4>
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-lbl">Full Name:</span>
                    <strong class="info-val">{{ selectedOrder.customer.fullName }}</strong>
                  </div>
                  <div class="info-item">
                    <span class="info-lbl">Phone Number:</span>
                    <a [href]="'tel:' + selectedOrder.customer.phone" class="phone-link-big">
                      <i class="fa-solid fa-phone"></i> {{ selectedOrder.customer.phone }}
                    </a>
                  </div>
                  <div class="info-item full-width">
                    <span class="info-lbl">Delivery Address:</span>
                    <p class="address-text">{{ selectedOrder.customer.address }}</p>
                  </div>
                  @if (selectedOrder.customer.customerNotes) {
                    <div class="info-item full-width">
                      <span class="info-lbl">Customer Notes:</span>
                      <p class="customer-note-box">{{ selectedOrder.customer.customerNotes }}</p>
                    </div>
                  }
                </div>
              </div>

              <!-- Ordered Items List -->
              <div class="detail-section">
                <h4 class="section-heading">
                  <i class="fa-solid fa-box-open"></i> Ordered Items
                </h4>
                <div class="items-mini-table">
                  @for (item of selectedOrder.items; track item.item) {
                    <div class="order-item-line">
                      <div class="line-name">
                        <strong>{{ item.name }}</strong>
                        <span class="line-qty">Qty: {{ item.quantity }} &times; \${{ item.price | number:'1.2-2' }}</span>
                      </div>
                      <div class="line-subtotal">
                        \${{ item.subtotal | number:'1.2-2' }}
                      </div>
                    </div>
                  }
                </div>
                <div class="order-grand-total">
                  <span>Grand Total:</span>
                  <strong>\${{ selectedOrder.totalAmount | number:'1.2-2' }}</strong>
                </div>
              </div>

              <!-- Order Status & Manager Notes Form -->
              <div class="detail-section admin-controls-section">
                <h4 class="section-heading">
                  <i class="fa-solid fa-sliders"></i> Order Status & Manager Notes
                </h4>

                <!-- Status Selector -->
                <div class="form-group">
                  <label class="form-label">Order Status (Opened / Closed):</label>
                  <div class="status-toggle-group">
                    <button
                      type="button"
                      (click)="editStatus = 'opened'"
                      [class.active-opened]="editStatus === 'opened'"
                      class="status-toggle-btn"
                    >
                      <i class="fa-solid fa-clock"></i>
                      <span>Opened (Pending Delivery)</span>
                    </button>
                    <button
                      type="button"
                      (click)="editStatus = 'closed'"
                      [class.active-closed]="editStatus === 'closed'"
                      class="status-toggle-btn"
                    >
                      <i class="fa-solid fa-circle-check"></i>
                      <span>Closed (Delivered & Paid)</span>
                    </button>
                  </div>
                </div>

                <!-- Manager Notes Field -->
                <div class="form-group">
                  <label class="form-label">Manager Internal Notes:</label>
                  @if (getManagerNotes(selectedOrder.managerNotes).length > 0) {
                    <div class="manager-notes-history">
                      @for (note of getManagerNotes(selectedOrder.managerNotes); track $index) {
                        <div class="manager-note-entry">
                          <div class="manager-note-content">
                            <p>{{ getNoteText(note) }}</p>
                            <small>
                              <i class="fa-regular fa-clock"></i>
                              {{ getNoteDate(note) | date:'medium' }}
                            </small>
                          </div>
                          <button
                            type="button"
                            class="icon-delete-note"
                            title="Delete this manager note"
                            aria-label="Delete this manager note"
                            [disabled]="updating"
                            (click)="deleteManagerNote($index)"
                          >
                            <i class="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      }
                    </div>
                  }
                  <label class="form-label manager-note-add-label">Add a new note:</label>
                  <textarea
                    rows="3"
                    [(ngModel)]="editManagerNotes"
                    placeholder="e.g. Called customer on 3 PM, confirmed delivery for tomorrow morning at 10 AM..."
                    class="form-control"
                  ></textarea>
                </div>
              </div>
            </div>

            <div class="modal-footer">
              <button (click)="closeOrderModal()" class="btn btn-secondary">Close</button>
              <button (click)="saveOrderUpdates()" [disabled]="updating" class="btn btn-primary">
                @if (updating) {
                  <i class="fa-solid fa-spinner fa-spin"></i>
                  <span>Saving...</span>
                } @else {
                  <i class="fa-solid fa-floppy-disk"></i>
                  <span>Save Changes</span>
                }
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .page-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 0.25rem;
    }
    .page-subtitle {
      color: var(--gray-500);
      font-size: 0.95rem;
    }
    .filter-tabs {
      display: flex;
      background: #e2e8f0;
      padding: 0.25rem;
      border-radius: var(--radius-md);
      gap: 0.25rem;
    }
    .tab-btn {
      padding: 0.5rem 1rem;
      border-radius: var(--radius-sm);
      border: none;
      background: transparent;
      font-weight: 600;
      font-size: 0.875rem;
      color: var(--gray-600);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      transition: all 0.15s;
    }
    .tab-btn.active {
      background: #fff;
      color: var(--gray-900);
      box-shadow: var(--shadow-sm);
    }
    .tab-opened.active {
      color: #b45309;
    }
    .tab-closed.active {
      color: #047857;
    }
    .phone-call-info-card {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: var(--radius-md);
      padding: 0.85rem 1.25rem;
      margin-bottom: 1.75rem;
      color: #166534;
      font-size: 0.875rem;
    }
    .phone-call-info-card i {
      font-size: 1.25rem;
    }
    .phone-action-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      background: var(--primary-light);
      color: var(--primary);
      padding: 0.35rem 0.65rem;
      border-radius: var(--radius-md);
      font-weight: 600;
      font-size: 0.85rem;
      text-decoration: none;
      transition: background 0.15s;
    }
    .phone-action-btn:hover {
      background: #e0e7ff;
    }
    .notes-preview {
      display: inline-block;
      max-width: 180px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--gray-600);
      font-size: 0.85rem;
    }
    .note-cell-wrap {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }
    .note-date-sub {
      font-size: 0.72rem;
      color: var(--gray-400);
    }
    .label-with-date {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.35rem;
    }
    .note-created-tag {
      font-size: 0.75rem;
      color: var(--gray-500);
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      background: var(--gray-100);
      padding: 0.15rem 0.45rem;
      border-radius: var(--radius-sm);
    }
    .manager-notes-history {
      max-height: 240px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }
    .manager-note-entry {
      border: 1px solid var(--gray-200);
      border-radius: var(--radius-md);
      padding: 0.65rem 0.75rem;
      background: var(--gray-50);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
    }
    .manager-note-content {
      min-width: 0;
    }
    .icon-delete-note {
      width: 32px;
      height: 32px;
      flex: 0 0 32px;
      border: 1px solid #fecaca;
      border-radius: var(--radius-sm);
      background: #fff;
      color: #dc2626;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .icon-delete-note:hover {
      background: #fee2e2;
    }
    .icon-delete-note:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .manager-note-entry p {
      margin: 0 0 0.35rem;
      color: var(--gray-700);
      white-space: pre-wrap;
    }
    .manager-note-entry small {
      color: var(--gray-500);
      font-size: 0.75rem;
    }
    .manager-note-add-label {
      margin-bottom: 0.35rem;
    }
    .modal-lg {
      max-width: 680px;
    }
    .modal-date {
      font-size: 0.85rem;
      color: var(--gray-500);
    }
    .close-x-btn {
      background: none;
      border: none;
      font-size: 1.2rem;
      color: var(--gray-400);
      cursor: pointer;
    }
    .detail-section {
      margin-bottom: 1.75rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--gray-200);
    }
    .detail-section:last-child {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }
    .section-heading {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .section-heading i {
      color: var(--primary);
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .full-width {
      grid-column: 1 / -1;
    }
    .info-lbl {
      display: block;
      font-size: 0.775rem;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--gray-500);
      margin-bottom: 0.2rem;
    }
    .phone-link-big {
      font-weight: 700;
      color: var(--primary);
      font-size: 1.05rem;
    }
    .address-text {
      background: var(--gray-50);
      padding: 0.75rem;
      border-radius: var(--radius-md);
      font-size: 0.9rem;
      color: var(--gray-800);
    }
    .customer-note-box {
      background: #fefce8;
      border: 1px solid #fef08a;
      padding: 0.75rem;
      border-radius: var(--radius-md);
      font-size: 0.875rem;
      color: #854d0e;
    }
    .items-mini-table {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    .order-item-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.65rem 0.85rem;
      background: var(--gray-50);
      border-radius: var(--radius-md);
    }
    .line-name strong {
      display: block;
      font-size: 0.9rem;
      color: var(--gray-900);
    }
    .line-qty {
      font-size: 0.8rem;
      color: var(--gray-500);
    }
    .line-subtotal {
      font-weight: 700;
      font-size: 0.95rem;
      color: var(--gray-900);
    }
    .order-grand-total {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 1rem;
      margin-top: 1rem;
      font-size: 1.15rem;
    }
    .order-grand-total strong {
      font-size: 1.4rem;
      color: var(--primary);
    }
    .status-toggle-group {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .status-toggle-btn {
      padding: 0.85rem 1rem;
      border-radius: var(--radius-md);
      border: 2px solid var(--gray-300);
      background: #fff;
      font-weight: 700;
      font-size: 0.9rem;
      color: var(--gray-600);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: all 0.2s;
    }
    .active-opened {
      border-color: #f59e0b;
      background: #fffbeb;
      color: #b45309;
    }
    .active-closed {
      border-color: #10b981;
      background: #ecfdf5;
      color: #047857;
    }
    .alert-box {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.85rem 1.25rem;
      border-radius: var(--radius-md);
      margin-bottom: 1.5rem;
      font-size: 0.9rem;
      font-weight: 600;
    }
    .alert-success-box {
      background: var(--success-light);
      color: #065f46;
      border: 1px solid #a7f3d0;
    }
    .alert-error-box {
      background: var(--danger-light);
      color: #991b1b;
      border: 1px solid #fecaca;
    }
    .loading-state, .empty-state {
      text-align: center;
      padding: 4rem 1.5rem;
      color: var(--gray-500);
    }

    /* Responsive styles for Orders page */
    @media (max-width: 768px) {
      .page-top-bar {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
        margin-bottom: 1.25rem;
      }
      .page-title {
        font-size: 1.45rem;
      }
      .filter-tabs {
        display: flex;
        width: 100%;
        gap: 0.5rem;
      }
      .filter-tabs .tab-btn {
        flex: 1;
        text-align: center;
        justify-content: center;
        padding: 0.6rem 0.5rem;
        font-size: 0.825rem;
      }
      .phone-call-info-card {
        padding: 0.85rem 1rem;
        font-size: 0.825rem;
        gap: 0.65rem;
      }
      .table-container {
        overflow-x: hidden;
        background: transparent;
        border: none;
        box-shadow: none;
        padding: 0;
      }
      .responsive-table,
      .responsive-table tbody,
      .responsive-table tr,
      .responsive-table td {
        display: block;
        width: 100%;
        box-sizing: border-box;
      }
      .responsive-table thead {
        display: none;
      }
      .responsive-table tr {
        background: #ffffff;
        border: 1px solid var(--gray-200);
        border-radius: var(--radius-lg);
        margin: 0 0 0.85rem 0;
        padding: 0.85rem 1rem;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
        box-sizing: border-box;
        width: 100%;
      }
      .responsive-table tr:last-child {
        margin-bottom: 0;
      }
      .responsive-table tr:hover {
        background-color: #fafbfc;
      }
      .responsive-table td {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.55rem 0;
        border: none;
        border-bottom: 1px dashed var(--gray-200);
        font-size: 0.875rem;
        text-align: right;
        box-sizing: border-box;
        word-break: break-word;
        overflow-wrap: anywhere;
      }
      .responsive-table td::before {
        content: attr(data-label);
        font-weight: 600;
        font-size: 0.8rem;
        color: var(--gray-500);
        text-transform: uppercase;
        letter-spacing: 0.02em;
        text-align: left;
        margin-right: 0.75rem;
        flex-shrink: 0;
      }
      html[dir='rtl'] .responsive-table td {
        text-align: left;
      }
      html[dir='rtl'] .responsive-table td::before {
        text-align: right;
        margin-right: 0;
        margin-left: 0.75rem;
      }
      .responsive-table td[data-label="Manager Notes"] {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.35rem;
      }
      .responsive-table td[data-label="Manager Notes"] .note-cell-wrap {
        width: 100%;
        text-align: left;
      }
      html[dir='rtl'] .responsive-table td[data-label="Manager Notes"] .note-cell-wrap {
        text-align: right;
      }
      .responsive-table td.action-cell {
        border-bottom: none;
        padding-top: 0.75rem;
        padding-bottom: 0.25rem;
        display: block;
      }
      .responsive-table td.action-cell::before {
        display: none;
      }
      .responsive-table td.action-cell .action-btn {
        width: 100%;
        justify-content: center;
        padding: 0.55rem;
        font-weight: 600;
      }
    }
  `]
})
export class AdminOrdersComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  loading: boolean = true;
  updating: boolean = false;
  currentFilter: 'all' | 'opened' | 'closed' = 'all';

  selectedOrder: Order | null = null;
  editStatus: 'pending' | 'opened' | 'closed' = 'opened';
  editManagerNotes: string = '';

  alertMessage: string = '';
  alertType: 'success' | 'error' = 'success';
  private refreshSubscription?: Subscription;

  constructor(
    private orderService: OrderService,
    private cdr: ChangeDetectorRef,
    private dataRefresh: DataRefreshService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
    this.refreshSubscription = this.dataRefresh.changes.subscribe(() => {
      this.loadOrders();
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  loadOrders(): void {
    this.loading = true;
    this.cdr.markForCheck();
    const filterArg = this.currentFilter === 'all' ? undefined : this.currentFilter;
    this.orderService.getOrders(filterArg).subscribe({
      next: (res) => {
        if (res.success) this.orders = res.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error fetching orders:', err);
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  setFilter(filter: 'all' | 'opened' | 'closed'): void {
    this.currentFilter = filter;
    this.loadOrders();
  }

  getManagerNotes(noteData: any): any[] {
    if (!noteData) return [];
    if (Array.isArray(noteData)) return noteData;
    return [noteData];
  }

  getNoteText(noteData: any): string {
    if (!noteData) return '—';
    if (Array.isArray(noteData)) {
      return noteData.length ? this.getNoteText(noteData[noteData.length - 1]) : '—';
    }
    if (typeof noteData === 'object') {
      return noteData.note || noteData.text || '—';
    }
    return String(noteData);
  }

  getNoteDate(noteData: any): string | Date | null {
    if (!noteData) return null;
    if (Array.isArray(noteData)) {
      return noteData.length ? this.getNoteDate(noteData[noteData.length - 1]) : null;
    }
    if (typeof noteData === 'object' && noteData.createdAt) {
      return noteData.createdAt;
    }
    return null;
  }

  openOrderModal(order: Order): void {
    this.selectedOrder = order;
    this.editStatus = order.status === 'pending' ? 'opened' : order.status;
    this.editManagerNotes = '';
  }

  closeOrderModal(): void {
    this.selectedOrder = null;
  }

  deleteManagerNote(index: number): void {
    if (!this.selectedOrder || this.updating) return;

    this.updating = true;
    this.orderService.updateOrder(this.selectedOrder._id, {
      status: this.editStatus === 'closed' ? 'closed' : 'opened',
      deleteManagerNoteIndex: index
    }).subscribe({
      next: (res) => {
        this.updating = false;
        this.selectedOrder = res.data;
        this.editManagerNotes = '';
        this.loadOrders();
        this.showAlert('Manager note deleted successfully', 'success');
      },
      error: (err) => {
        this.updating = false;
        this.showAlert(err.error?.message || 'Failed to delete manager note', 'error');
      }
    });
  }

  saveOrderUpdates(): void {
    if (!this.selectedOrder) return;

    this.updating = true;
    const newNote = this.editManagerNotes.trim();
    const updateData: { status: 'opened' | 'closed'; managerNotes?: any } = {
      status: this.editStatus === 'closed' ? 'closed' : 'opened'
    };
    if (newNote) {
      updateData.managerNotes = { note: newNote, createdAt: new Date() };
    }

    this.orderService.updateOrder(this.selectedOrder._id, updateData).subscribe({
      next: (res) => {
        this.updating = false;
        this.showAlert('Order updated successfully', 'success');
        this.closeOrderModal();
        this.loadOrders();
      },
      error: (err) => {
        this.updating = false;
        this.showAlert(err.error?.message || 'Failed to update order', 'error');
      }
    });
  }

  showAlert(message: string, type: 'success' | 'error'): void {
    this.alertMessage = message;
    this.alertType = type;
    setTimeout(() => {
      this.alertMessage = '';
    }, 4500);
  }
}
