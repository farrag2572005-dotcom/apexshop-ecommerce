import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { DashboardStats, Order } from '../../core/models/order.model';
import { DataRefreshService } from '../../core/services/data-refresh.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-page">
      <div class="dash-header">
        <div>
          <h1 class="dash-title">Store Overview</h1>
          <p class="dash-subtitle">Track orders, inventory metrics, and category coverage</p>
        </div>
        <div class="dash-actions">
          <a routerLink="/admin/orders" class="btn btn-primary btn-sm">
            <i class="fa-solid fa-list-check"></i> Manage Orders
          </a>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <!-- Opened Orders -->
        <div class="stat-card card">
          <div class="stat-icon-wrap stat-amber">
            <i class="fa-solid fa-clock"></i>
          </div>
          <div class="stat-info">
            <span class="stat-label">Opened Orders (Pending Call)</span>
            <span class="stat-value">{{ stats?.openOrders || 0 }}</span>
            <span class="stat-sub text-amber">Needs phone confirmation</span>
          </div>
        </div>

        <!-- Closed Orders -->
        <div class="stat-card card">
          <div class="stat-icon-wrap stat-green">
            <i class="fa-solid fa-circle-check"></i>
          </div>
          <div class="stat-info">
            <span class="stat-label">Closed Orders (Delivered)</span>
            <span class="stat-value">{{ stats?.closedOrders || 0 }}</span>
            <span class="stat-sub text-green">Completed purchases</span>
          </div>
        </div>

        <!-- Total Orders -->
        <div class="stat-card card">
          <div class="stat-icon-wrap stat-blue">
            <i class="fa-solid fa-box-archive"></i>
          </div>
          <div class="stat-info">
            <span class="stat-label">Total Orders</span>
            <span class="stat-value">{{ stats?.totalOrders || 0 }}</span>
            <span class="stat-sub">Lifetime orders</span>
          </div>
        </div>

        <!-- Total Items -->
        <div class="stat-card card">
          <div class="stat-icon-wrap stat-indigo">
            <i class="fa-solid fa-cubes"></i>
          </div>
          <div class="stat-info">
            <span class="stat-label">Total Items</span>
            <span class="stat-value">{{ stats?.totalItems || 0 }}</span>
            <span class="stat-sub">In stock catalog</span>
          </div>
        </div>
      </div>

      <!-- Recent Opened Orders Table -->
      <div class="section-card card mt-4">
        <div class="section-card-header">
          <div class="header-left">
            <i class="fa-solid fa-phone-volume header-icon"></i>
            <div>
              <h3>Recent Open Orders</h3>
              <p>Orders awaiting direct customer phone call confirmation & dispatch</p>
            </div>
          </div>
          <a routerLink="/admin/orders" class="btn btn-secondary btn-sm">View All Orders</a>
        </div>

        @if (loading) {
          <div class="loading-state">
            <i class="fa-solid fa-spinner fa-spin"></i>
            <p>Loading recent orders...</p>
          </div>
        } @else if (recentOrders.length === 0) {
          <div class="empty-state">
            <i class="fa-solid fa-clipboard-check"></i>
            <h4>All Caught Up!</h4>
            <p>There are no opened orders waiting for phone confirmation right now.</p>
          </div>
        } @else {
          <div class="table-container">
            <table class="custom-table responsive-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer Name</th>
                  <th>Phone Number</th>
                  <th>Items Count</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                @for (order of recentOrders; track order._id) {
                  <tr>
                    <td data-label="Order ID"><code>#{{ order._id.slice(-6) }}</code></td>
                    <td data-label="Customer Name"><strong>{{ order.customer.fullName }}</strong></td>
                    <td data-label="Phone Number">
                      <a [href]="'tel:' + order.customer.phone" class="phone-link">
                        <i class="fa-solid fa-phone"></i> {{ order.customer.phone }}
                      </a>
                    </td>
                    <td data-label="Items Count">{{ order.items.length }} items</td>
                    <td data-label="Total Amount"><strong>\${{ order.totalAmount | number:'1.2-2' }}</strong></td>
                    <td data-label="Status">
                      <span class="badge badge-opened">
                        <i class="fa-solid fa-clock"></i> {{ order.status }}
                      </span>
                    </td>
                    <td data-label="Action" class="action-cell">
                      <a routerLink="/admin/orders" class="btn btn-secondary btn-sm action-btn">
                        <span>Details & Notes</span>
                      </a>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .dash-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    .dash-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 0.25rem;
    }
    .dash-subtitle {
      color: var(--gray-500);
      font-size: 0.95rem;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      padding: 1.5rem;
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }
    .stat-icon-wrap {
      width: 54px;
      height: 54px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      flex-shrink: 0;
    }
    .stat-amber { background: #fef3c7; color: #d97706; }
    .stat-green { background: #d1fae5; color: #059669; }
    .stat-blue { background: #e0f2fe; color: #0284c7; }
    .stat-indigo { background: #e0e7ff; color: #4f46e5; }

    .stat-info { display: flex; flex-direction: column; }
    .stat-label { font-size: 0.8rem; font-weight: 600; color: var(--gray-500); text-transform: uppercase; }
    .stat-value { font-size: 1.75rem; font-weight: 800; color: var(--gray-900); line-height: 1.2; margin: 0.15rem 0; }
    .stat-sub { font-size: 0.75rem; font-weight: 500; }
    .text-amber { color: #d97706; }
    .text-green { color: #059669; }

    .section-card {
      border-radius: var(--radius-xl);
      overflow: hidden;
    }
    .section-card-header {
      padding: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--gray-200);
      background: #fff;
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    .header-icon {
      font-size: 1.5rem;
      color: var(--primary);
    }
    .section-card-header h3 {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--gray-900);
    }
    .section-card-header p {
      font-size: 0.85rem;
      color: var(--gray-500);
      margin: 0;
    }
    .phone-link {
      color: var(--primary);
      font-weight: 600;
      text-decoration: underline;
    }
    .mt-4 { margin-top: 1.5rem; }
    .loading-state, .empty-state {
      text-align: center;
      padding: 3.5rem 1.5rem;
      color: var(--gray-500);
    }
    .empty-state i {
      font-size: 2.5rem;
      color: var(--success);
      margin-bottom: 0.75rem;
    }
    .empty-state h4 {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--gray-800);
      margin-bottom: 0.25rem;
    }

    /* Responsive styles for Dashboard Header & Stats Grid */
    @media (max-width: 640px) {
      .dash-header {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
        margin-bottom: 1.25rem;
      }
      .dash-actions .btn {
        width: 100%;
        justify-content: center;
      }
      .dash-title {
        font-size: 1.45rem;
      }
      .stats-grid {
        grid-template-columns: 1fr;
        gap: 0.85rem;
      }
    }

    /* Responsive styles for Recent Open Orders section */
    @media (max-width: 768px) {
      .section-card {
        border-radius: var(--radius-lg);
        overflow: hidden;
      }
      .section-card-header {
        flex-direction: column;
        align-items: stretch;
        gap: 0.85rem;
        padding: 1.15rem 1rem;
      }
      .section-card-header .btn {
        width: 100%;
        text-align: center;
        justify-content: center;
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
      .responsive-table tbody {
        padding: 0.75rem;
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
export class AdminDashboardComponent implements OnInit, OnDestroy {
  stats: DashboardStats | null = null;
  recentOrders: Order[] = [];
  loading: boolean = true;
  private refreshSubscription?: Subscription;

  constructor(
    private orderService: OrderService,
    private cdr: ChangeDetectorRef,
    private dataRefresh: DataRefreshService
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadRecentOpenOrders();
    this.refreshSubscription = this.dataRefresh.changes.subscribe(() => {
      this.loadStats();
      this.loadRecentOpenOrders();
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  loadStats(): void {
    this.orderService.getDashboardStats().subscribe({
      next: (res) => {
        if (res.success) {
          this.stats = res.data;
          this.cdr.markForCheck();
        }
      },
      error: (err) => console.error('Stats error:', err)
    });
  }

  loadRecentOpenOrders(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.orderService.getOrders('opened').subscribe({
      next: (res) => {
        if (res.success) {
          this.recentOrders = res.data.slice(0, 5);
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}
