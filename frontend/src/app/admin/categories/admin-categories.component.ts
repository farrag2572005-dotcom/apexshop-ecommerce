import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models/category.model';
import { DataRefreshService } from '../../core/services/data-refresh.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-categories-page">
      <div class="page-top-bar">
        <div>
          <h1 class="page-title">Item Categories</h1>
          <p class="page-subtitle">Organize and structure your store items into distinct categories</p>
        </div>
        <button (click)="openAddModal()" class="btn btn-primary">
          <i class="fa-solid fa-plus"></i>
          <span>Add New Category</span>
        </button>
      </div>

      @if (alertMessage) {
        <div class="alert-box" [ngClass]="alertType === 'success' ? 'alert-success-box' : 'alert-error-box'">
          <i [class]="alertType === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'"></i>
          <span>{{ alertMessage }}</span>
        </div>
      }

      <!-- Categories Table -->
      @if (loading) {
        <div class="loading-state">
          <i class="fa-solid fa-spinner fa-spin"></i>
          <p>Loading categories...</p>
        </div>
      } @else if (categories.length === 0) {
        <div class="empty-state card">
          <i class="fa-solid fa-tags"></i>
          <h3>No Categories Found</h3>
          <p>Create your first category to start organizing products.</p>
          <button (click)="openAddModal()" class="btn btn-primary mt-3">Add Category</button>
        </div>
      } @else {
        <div class="table-container">
          <table class="custom-table responsive-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Category Name</th>
                <th>Description</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (cat of categories; track cat._id) {
                <tr>
                  <td data-label="Image">
                    <img
                      [src]="cat.imageUrl || 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=100&auto=format&fit=crop&q=80'"
                      [alt]="cat.name"
                      class="cat-thumb"
                    />
                  </td>
                  <td data-label="Category Name"><strong>{{ cat.name }}</strong></td>
                  <td data-label="Description">
                    <span class="desc-text">{{ cat.description || 'No description provided' }}</span>
                  </td>
                  <td data-label="Created At">{{ cat.createdAt ? (cat.createdAt | date:'mediumDate') : '-' }}</td>
                  <td data-label="Actions" class="action-cell">
                    <div class="action-btns">
                      <button (click)="openEditModal(cat)" class="btn btn-secondary btn-sm" title="Edit Category">
                        <i class="fa-solid fa-pen-to-square"></i>
                        <span class="action-btn-text">Edit</span>
                      </button>
                      <button (click)="deleteCategory(cat)" class="btn btn-danger btn-sm" title="Delete Category">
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
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3 class="modal-title">{{ isEditing ? 'Edit Category' : 'Create New Category' }}</h3>
              <button (click)="closeModal()" class="close-x-btn">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form (ngSubmit)="saveCategory()">
              <div class="modal-body">
                <div class="form-group">
                  <label class="form-label">Category Name <span class="required">*</span></label>
                  <input
                    type="text"
                    name="name"
                    [(ngModel)]="formData.name"
                    required
                    placeholder="e.g. Electronics, Fashion, Home..."
                    class="form-control"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Description</label>
                  <textarea
                    name="description"
                    rows="3"
                    [(ngModel)]="formData.description"
                    placeholder="Brief description of items included in this category..."
                    class="form-control"
                  ></textarea>
                </div>

                <div class="form-group">
                  <label class="form-label">Category Cover Image URL</label>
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
                    <span>{{ isEditing ? 'Update Category' : 'Create Category' }}</span>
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
      margin-bottom: 2rem;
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
    .cat-thumb {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      object-fit: cover;
      background: var(--gray-100);
    }
    .desc-text {
      color: var(--gray-500);
      font-size: 0.875rem;
      max-width: 380px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .action-btns {
      display: flex;
      align-items: center;
      gap: 0.5rem;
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
    .close-x-btn {
      background: none;
      border: none;
      font-size: 1.2rem;
      color: var(--gray-400);
      cursor: pointer;
    }
    .close-x-btn:hover {
      color: var(--gray-700);
    }
    .required {
      color: var(--danger);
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
    .empty-state h3 {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--gray-800);
      margin-bottom: 0.35rem;
    }
    .action-btn-text {
      display: none;
    }

    /* Responsive styles for Categories page */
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
export class AdminCategoriesComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  loading: boolean = true;
  saving: boolean = false;
  showModal: boolean = false;
  isEditing: boolean = false;
  selectedCategoryId: string = '';

  formData = {
    name: '',
    description: '',
    imageUrl: ''
  };

  alertMessage: string = '';
  alertType: 'success' | 'error' = 'success';
  private refreshSubscription?: Subscription;

  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef,
    private dataRefresh: DataRefreshService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.refreshSubscription = this.dataRefresh.changes.subscribe(() => {
      this.loadCategories();
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  loadCategories(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        if (res.success) this.categories = res.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  openAddModal(): void {
    this.isEditing = false;
    this.selectedCategoryId = '';
    this.formData = { name: '', description: '', imageUrl: '' };
    this.showModal = true;
  }

  openEditModal(cat: Category): void {
    this.isEditing = true;
    this.selectedCategoryId = cat._id;
    this.formData = {
      name: cat.name,
      description: cat.description || '',
      imageUrl: cat.imageUrl || ''
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveCategory(): void {
    if (!this.formData.name.trim()) {
      this.showAlert('Category name is required', 'error');
      return;
    }

    this.saving = true;

    if (this.isEditing) {
      this.categoryService.updateCategory(this.selectedCategoryId, this.formData).subscribe({
        next: (res) => {
          this.saving = false;
          this.showModal = false;
          this.showAlert('Category updated successfully', 'success');
          this.loadCategories();
        },
        error: (err) => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Failed to update category', 'error');
        }
      });
    } else {
      this.categoryService.createCategory(this.formData).subscribe({
        next: (res) => {
          this.saving = false;
          this.showModal = false;
          this.showAlert('Category created successfully', 'success');
          this.loadCategories();
        },
        error: (err) => {
          this.saving = false;
          this.showAlert(err.error?.message || 'Failed to create category', 'error');
        }
      });
    }
  }

  deleteCategory(cat: Category): void {
    if (confirm(`Are you sure you want to delete category "${cat.name}"?`)) {
      this.categoryService.deleteCategory(cat._id).subscribe({
        next: (res) => {
          this.showAlert('Category deleted successfully', 'success');
          this.loadCategories();
        },
        error: (err) => {
          this.showAlert(err.error?.message || 'Cannot delete category with active products', 'error');
        }
      });
    }
  }

  showAlert(message: string, type: 'success' | 'error'): void {
    this.alertMessage = message;
    this.alertType = type;
    setTimeout(() => {
      this.alertMessage = '';
    }, 4500);
  }
}
