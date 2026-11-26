import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ItemDetailsComponent } from './pages/item-details/item-details.component';
import { FavoritesComponent } from './pages/favorites/favorites.component';
import { CartComponent } from './pages/cart/cart.component';
import { BuyComponent } from './pages/buy/buy.component';
import { AdminLoginComponent } from './admin/login/admin-login.component';
import { AdminLayoutComponent } from './admin/layout/admin-layout.component';
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { AdminCategoriesComponent } from './admin/categories/admin-categories.component';
import { AdminItemsComponent } from './admin/items/admin-items.component';
import { AdminOrdersComponent } from './admin/orders/admin-orders.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public Storefront Pages
  { path: '', component: HomeComponent, title: 'ApexShop | Curated Products' },
  { path: 'item/:id', component: ItemDetailsComponent, title: 'Item Details | ApexShop' },
  { path: 'favorites', component: FavoritesComponent, title: 'My Favorites | ApexShop' },
  { path: 'cart', component: CartComponent, title: 'Shopping Cart | ApexShop' },
  { path: 'buy', component: BuyComponent, title: 'Checkout & Buy | ApexShop' },

  // Manager Portal Authentication
  { path: 'admin/login', component: AdminLoginComponent, title: 'Manager Login | ApexShop' },

  // Protected Manager Dashboard Layout & Pages
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent, title: 'Manager Dashboard | ApexShop' },
      { path: 'categories', component: AdminCategoriesComponent, title: 'Manage Categories | ApexShop' },
      { path: 'items', component: AdminItemsComponent, title: 'Manage Items & Stock | ApexShop' },
      { path: 'orders', component: AdminOrdersComponent, title: 'Manage Orders | ApexShop' }
    ]
  },

  // Fallback
  { path: '**', redirectTo: '' }
];
