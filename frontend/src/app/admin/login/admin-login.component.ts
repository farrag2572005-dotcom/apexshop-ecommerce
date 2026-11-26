import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-page">
      <div class="login-card card">
        <div class="card-header">
          <div class="icon-circle">
            <i class="fa-solid fa-shield-halved"></i>
          </div>
          <h1>Manager Portal</h1>
          <p>Sign in to access store management dashboard</p>
        </div>

        @if (errorMessage) {
          <div class="alert-error">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <span>{{ errorMessage }}</span>
          </div>
        }

        <form (ngSubmit)="onLogin()" class="login-form">
          <div class="form-group">
            <label class="form-label" for="email">Manager Email</label>
            <input
              type="email"
              id="email"
              name="email"
              [(ngModel)]="email"
              required
              class="form-control"
              placeholder="manager@ecommerce.com"
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              [(ngModel)]="password"
              required
              class="form-control"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" [disabled]="loading" class="btn btn-primary btn-lg login-btn">
            @if (loading) {
              <i class="fa-solid fa-spinner fa-spin"></i>
              <span>Signing in...</span>
            } @else {
              <i class="fa-solid fa-right-to-bracket"></i>
              <span>Sign In as Manager</span>
            }
          </button>
        </form>

        <!-- Quick Demo Fill -->
        <div class="demo-box">
          <div class="demo-header">
            <i class="fa-solid fa-key"></i>
            <strong>Default Manager Account:</strong>
          </div>
          <div class="demo-creds">
            <div>Email: <code>manager&#64;ecommerce.com</code></div>
            <div>Password: <code>manager123456</code></div>
          </div>
          <button (click)="fillDemoCredentials()" type="button" class="btn btn-secondary btn-sm mt-2">
            Fill Demo Credentials
          </button>
        </div>

        <div class="back-store">
          <a routerLink="/" class="back-link">
            <i class="fa-solid fa-arrow-left"></i> Back to Public Store
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      padding: 2rem 1rem;
    }
    .login-card {
      width: 100%;
      max-width: 440px;
      padding: 2.75rem 2.25rem;
      border-radius: var(--radius-xl);
      background: #ffffff;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    }
    .card-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    .icon-circle {
      width: 64px;
      height: 64px;
      border-radius: var(--radius-full);
      background: var(--primary-light);
      color: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
      margin: 0 auto 1.25rem;
    }
    .card-header h1 {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--gray-900);
      margin-bottom: 0.25rem;
    }
    .card-header p {
      color: var(--gray-500);
      font-size: 0.9rem;
    }
    .alert-error {
      background: var(--danger-light);
      color: #b91c1c;
      border: 1px solid #fecaca;
      border-radius: var(--radius-md);
      padding: 0.75rem 1rem;
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
    }
    .login-btn {
      width: 100%;
      margin-top: 0.5rem;
      margin-bottom: 1.75rem;
    }
    .demo-box {
      background: var(--gray-50);
      border: 1px dashed var(--gray-300);
      border-radius: var(--radius-md);
      padding: 1rem;
      margin-bottom: 1.5rem;
      font-size: 0.85rem;
    }
    .demo-header {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      color: var(--gray-700);
      margin-bottom: 0.5rem;
    }
    .demo-creds {
      color: var(--gray-600);
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .demo-creds code {
      background: var(--gray-200);
      padding: 0.1rem 0.35rem;
      border-radius: 4px;
      font-family: monospace;
      color: var(--primary);
      font-weight: 600;
    }
    .back-store {
      text-align: center;
    }
    .back-link {
      color: var(--gray-500);
      font-size: 0.875rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      transition: color 0.15s;
    }
    .back-link:hover {
      color: var(--primary);
    }
  `]
})
export class AdminLoginComponent {
  email: string = 'manager@ecommerce.com';
  password: string = 'manager123456';
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  fillDemoCredentials(): void {
    this.email = 'manager@ecommerce.com';
    this.password = 'manager123456';
    this.cdr.markForCheck();
  }

  onLogin(): void {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please provide both email and password.';
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.loading = false;
        this.cdr.markForCheck();
        if (res.success) {
          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/dashboard';
          this.router.navigateByUrl(returnUrl);
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Login failed. Invalid credentials.';
        this.cdr.markForCheck();
      }
    });
  }
}

