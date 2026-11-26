import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ItemService } from '../../core/services/item.service';
import { CategoryService } from '../../core/services/category.service';
import { Item } from '../../core/models/item.model';
import { Category } from '../../core/models/category.model';
import { DataRefreshService } from '../../core/services/data-refresh.service';

@Component({
  selector: 'app-admin-items',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-items-page">
      <div class="page-top-bar">
        <div>
          <h1 class="page-title">Store Items & Stock Inventory</h1>
          <p class="page-subtitle">
            Manage product catalog, prices, and stock quantities (Quantity is strictly visible only to Manager)
          </p>
        </div>
        <button (click)="openAddModal()" class="btn btn-primary">
          <i class="fa-solid fa-plus"></i>
          <span>Add New Item</span>
        </button>
      </div>

      <!-- Secret Manager Badge Note -->
      <div class="manager-security-badge">
        <i class="fa-solid fa-user-shield"></i>
        <span>
          <strong>Manager Clearance:</strong> Exact product inventory quantities below are hidden from public users and visible exclusively within this manager portal.
        </span>
      </div>

      @if (alertMessage) {
        <div class="alert-box" [ngClass]="alertType === 'success' ? 'alert-success-box' : 'alert-error-box'">
          <i [class]="alertType === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'"></i>
          <span>{{ alertMessage }}</span>
        </div>
      }

      <!-- Items Table -->
      @if (loading) {
        <div class="loading-state">
          <i class="fa-solid fa-spinner fa-spin"></i>
          <p>Loading catalog items...</p>
        </div>
      } @else if (items.length === 0) {
        <div class="empty-state card">
          <i class="fa-solid fa-cubes"></i>
          <h3>No Items Found</h3>
          <p>Start adding products with price, description and stock quantity.</p>
          <button (click)="openAddModal()" class="btn btn-primary mt-3">Add First Item</button>
        </div>
      } @else {
        <div class="table-container">
          <table class="custom-table responsive-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <!-- Quantity: Explicitly visible only here in Dashboard -->
                <th class="quantity-col">
                  <i class="fa-solid fa-layer-group"></i> Quantity In Stock
                </th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (item of items; track item._id) {
                <tr>
                  <td data-label="Product">
                    <div class="item-name-cell">
                      <img
                        [src]="item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&auto=format&fit=crop&q=80'"
                        [alt]="item.name"
                        class="table-thumb"
                      />
                      <div>
                        <strong>{{ item.name }}</strong>
                        <p class="desc-snippet">{{ item.description }}</p>
                      </div>
                    </div>
                  </td>
                  <td data-label="Category">
                    <span class="badge badge-category">{{ getCategoryName(item.category) }}</span>
                  </td>
                  <td data-label="Price"><strong>\${{ item.price | number:'1.2-2' }}</strong></td>

                  <!-- Quantity Column -->
                  <td class="quantity-col" data-label="Quantity In Stock">
                    <div class="qty-indicator">
                      <span class="qty-pill" [class.qty-low]="(item.quantity || 0) <= 5">
                        {{ item.quantity !== undefined ? item.quantity : 0 }} units
                      </span>
                      @if ((item.quantity || 0) <= 5) {
                        <small class="low-stock-warning">Low Stock</small>
                      }
                    </div>
                  </td>

                  <td data-label="Status">
                    @if ((item.quantity || 0) > 0 && item.isAvailable) {
                      <span class="badge badge-instock">
                        <i class="fa-solid fa-circle-check"></i> Active
                      </span>
                    } @else {
                      <span class="badge badge-outofstock">
                        <i class="fa-solid fa-circle-xmark"></i> Out of Stock
                      </span>
                    }
                  </td>

                  <td data-label="Actions" class="action-cell">
                    <div class="action-btns">
                      <button (click)="openEditModal(item)" class="btn btn-secondary btn-sm" title="Edit Item">
                        <i class="fa-solid fa-pen-to-square"></i>
                        <span class="action-btn-text">Edit</span>
                      </button>
                      <button (click)="deleteItem(item)" class="btn btn-danger btn-sm" title="Delete Item">
                        <i class="fa-solid fa-trash-can"></i>
                        <span class="action-btn-text">Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Add/Edit Modal -->
      @if (showModal) {
        <div class="modal-backdrop" (click)="closeModal()">
          <div class="modal-content modal-lg" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3 class="modal-title">{{ isEditing ? 'Edit Item' : 'Add New Item' }}</h3>
              <button (click)="closeModal()" class="close-x-btn">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form (ngSubmit)="saveItem()">
              <div class="modal-body">
                <div class="form-group">
                  <label class="form-label">Item Name <span class="required">*</span></label>
                  <input
                    type="text"
                    name="name"
                    [(ngModel)]="formData.name"
                    required
                    placeholder="e.g. Wireless Noise-Cancelling Headphones"
                    class="form-control"
                  />
                </div>

                <div class="form-row-2">
                  <div class="form-group">
                    <label class="form-label">Price (\$) <span class="required">*</span></label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      name="price"
                      [(ngModel)]="formData.price"
                      required
                      placeholder="99.99"
                      class="form-control"
                    />
                  </div>

                  <!-- Quantity Field (Manager only) -->
                  <div class="form-group">
                    <label class="form-label">
                      Quantity (Stock) <span class="required">*</span>
                      <small class="highlight-label">(Visible only to Manager)</small>
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="quantity"
                      [(ngModel)]="formData.quantity"
                      required
                      placeholder="25"
                      class="form-control"
                    />
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Category <span class="required">*</span></label>
                  <select
                    name="category"
                    [(ngModel)]="formData.category"
                    required
                    class="form-control"
                  >
                    <option value="" disabled>Select a category</option>
                    @for (cat of categories; track cat._id) {
                      <option [value]="cat._id">{{ cat.name }}</option>
                    }
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label">Description <span class="required">*</span></label>
                  <textarea
                    name="description"
                    rows="3"
                    [(ngModel)]="formData.description"
                    required
                    placeholder="Detailed item description, features, and specs..."
                    class="form-control"
                  ></textarea>
                </div>

                <div class="form-group">
                  <label class="form-label">Image URL</label>
                  <input
                    type="url"
                    name="imageUrl"
                    [(ngModel)]="formData.imageUrl"
                    placeholder="https://images.unsplash.com/..."
                    class="form-control"
                  />
                </div>
              </div>

              <div class="modal-footer">
                <button type="button" (click)="closeModal()" class="btn btn-secondary">Cancel</button>
                <button type="submit" [disabled]="saving" class="btn btn-primary">
                  @if (saving) {
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    <span>Saving...</span>
                  } @else {
                    <i class="fa-solid fa-check"></i>
                    <span>{{ isEditing ? 'Update Item' : 'Add Item' }}</span>
                  }
                </button>
              </div>
            </form>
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
    .manager-security-badge {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: var(--radius-md);
      padding: 0.85rem 1.25rem;
      margin-bottom: 1.75rem;
      color: #1e40af;
      font-size: 0.875rem;
    }
    .manager-security-badge i {
      font-size: 1.25rem;
      color: var(--primary);
    }
    .item-name-cell {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .table-thumb {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-md);
      object-fit: cover;
      background: var(--gray-100);
    }
    .desc-snippet {
      font-size: 0.8rem;
      color: var(--gray-500);
      max-width: 320px;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
      margin-top: 2px;
    }
    .quantity-col {
      background: #f8fafc;
    }
    .qty-indicator {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .qty-pill {
      display: inline-block;
      font-weight: 700;
      font-size: 0.85rem;
      color: var(--gray-800);
      background: #e2e8f0;
      padding: 0.2rem 0.6rem;
      border-radius: var(--radius-sm);
      width: fit-content;
    }
    .qty-low {
      background: #fee2e2;
      color: #dc2626;
      border: 1px solid #fecaca;
    }
    .low-stock-warning {
      color: #dc2626;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
    }
    .action-btns {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .highlight-label {
      color: var(--primary);
      font-weight: 600;
    }
    .modal-lg {
      max-width: 680px;
    }
    .close-x-btn {
      background: none;
      border: none;
      font-size: 1.2rem;
      color: var(--gray-400);
      cursor: pointer;
    }
    .close-x-btn:hover { color: var(--gray-700); }
    .required { color: var(--danger); }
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
    .empty-state i {
      font-size: 3rem;
      color: var(--gray-400);
      margin-bottom: 1rem;
    }
    .action-btn-text {
      display: none;
    }

    /* Responsive styles for Items & Stock page */
    @media (max-width: 768px) {
      .page-top-bar {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
        margin-bottom: 1.25rem;
      }
      .page-top-bar .btn {
        width: 100%;
        justify-content: center;
      }
      .page-title {
        font-size: 1.45rem;
      }
      .manager-security-badge {
        padding: 0.85rem 1rem;
        font-size: 0.825rem;
        gap: 0.65rem;
      }
      .form-row-2 {
        grid-template-columns: 1fr;
        gap: 0.75rem;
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
      html[dir='rtl'] .responsive-table td::before {
        text-align: right;
        margin-right: 0;
        margin-left: 1rem;
      }
      .responsive-table td[data-label="Product"] {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }
      .responsive-table td[data-label="Product"]::before {
        margin-bottom: 0.25rem;
      }
      .responsive-table td[data-label="Product"] .item-name-cell {
        width: 100%;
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
      .responsive-table td.action-cell .action-btns {
        width: 100%;
        gap: 0.75rem;
      }
      .responsive-table td.action-cell .action-btns button {
        flex: 1;
        justify-content: center;
        padding: 0.55rem;
      }
      .action-btn-text {
        display: inline;
        margin-left: 0.35rem;
      }
      html[dir='rtl'] .action-btn-text {
        margin-left: 0;
        margin-right: 0.35rem;
      }
    }
  `]
})
export class AdminItemsComponent implements OnInit, OnDestroy {
  items: Item[] = [];
  categories: Category[] = [];
  loading: boolean = true;
  saving: boolean = false;
  showModal: boolean = false;
  isEditing: boolean = false;
  selectedItemId: string = '';

  formData = {
    name: '',
    description: '',
    price: 0,
    quantity: 0,
    category: '',
    imageUrl: '',
    isAvailable: true
  };

  alertMessage: string = '';
  alertType: 'success' | 'error' = 'success';
  private refreshSubscription?: Subscription;

  constructor(
    private itemService: ItemService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef,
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
      error: (err) => console.error('Error fetching categories:', err)
    });
  }

  loadItems(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.itemService.getItems().subscribe({
      next: (res) => {
        if (res.success) this.items = res.data;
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

  openAddModal(): void {
    this.isEditing = false;
    this.selectedItemId = '';
    this.formData = {
      name: '',
      description: '',
      price: 0,
      quantity: 10,
      category: this.categories.length > 0 ? this.categories[0]._id : '',
      imageUrl: '',
      isAvailable: true
    };
    this.showModal = true;
  }

  openEditModal(item: Item): void {
    this.isEditing = true;
    this.selectedItemId = item._id;
    const catId = typeof item.category === 'object' ? item.category._id : item.category;

    this.formData = {
      name: item.name,
      description: item.description,
      price: item.price,
      quantity: item.quantity !== undefined ? item.quantity : 0,
      category: catId,
      imageUrl: item.imageUrl || '',
      isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveItem(): void {
    if (!this.formData.name.trim() || !this.formData.description.trim() || !this.formData.category) {
      this.showAlert('Please fill all required fields.', 'error');
      return;
    }

    this.saving = true;

    if (this.isEditing) {
      this.itemService.updateItem(this.selectedItemId, this.formData).subscribe({
        next: (res) => {
          this.saving = false;
          this.showModal = false;
          this.showAlert('Item updated successfully', 'success');
          this.loadItems();
        },
        error: (err) => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Failed to update item', 'error');
        }
      });
    } else {
      this.itemService.createItem(this.formData).subscribe({
        next: (res) => {
          this.saving = false;
          this.showModal = false;
          this.showAlert('Item created successfully with stock quantity', 'success');
          this.loadItems();
        },
        error: (err) => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Failed to create item', 'error');
        }
      });
    }
  }

  deleteItem(item: Item): void {
    if (confirm(`Are you sure you want to delete item "${item.name}"?`)) {
      this.itemService.deleteItem(item._id).subscribe({
        next: (res) => {
          this.showAlert('Item deleted successfully', 'success');
          this.loadItems();
        },
        error: (err) => {
          this.showAlert(err.error?.message || 'Failed to delete item', 'error');
        }
      });
    }
  }

  getCategoryName(cat: Category | { _id: string; name: string } | string): string {
    if (typeof cat === 'object' && cat && cat.name) return cat.name;
    const found = this.categories.find((c) => c._id === cat);
    return found ? found.name : 'General';
  }

  showAlert(message: string, type: 'success' | 'error'): void {
    this.alertMessage = message;
    this.alertType = type;
    setTimeout(() => {
      this.alertMessage = '';
    }, 4500);
  }
}
