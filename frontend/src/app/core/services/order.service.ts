import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Order, DashboardStats } from '../models/order.model';
import { AuthService } from './auth.service';
import { DataRefreshService } from './data-refresh.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = '/api/orders';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private dataRefresh: DataRefreshService
  ) {}

  // Public: Placed by user on "Buy" page
  createOrder(orderData: {
    customer: { fullName: string; phone: string; email: string; address: string; customerNotes?: string };
    items: { itemId: string; quantity: number }[];
    paymentMethod: 'cod' | 'stripe';
    successUrl?: string;
    cancelUrl?: string;
  }): Observable<{ success: boolean; message: string; data: Order; checkoutUrl?: string }> {
    return this.http.post<{ success: boolean; message: string; data: Order; checkoutUrl?: string }>(
      this.apiUrl,
      orderData
    ).pipe(tap(() => this.dataRefresh.notify()));
  }

  verifyPayment(orderId: string, sessionId: string): Observable<{ success: boolean; data: { order: Order; stripe: any } }> {
    return this.http.get<{ success: boolean; data: { order: Order; stripe: any } }>(
      `${this.apiUrl}/${orderId}/status`,
      { params: { session_id: sessionId } }
    );
  }

  // Manager Protected: Get all orders
  getOrders(status?: 'opened' | 'closed'): Observable<{ success: boolean; count: number; data: Order[] }> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<{ success: boolean; count: number; data: Order[] }>(this.apiUrl, {
      params,
      headers: this.authService.getAuthHeaders()
    });
  }

  // Manager Protected: Get order details
  getOrderById(id: string): Observable<{ success: boolean; data: Order }> {
    return this.http.get<{ success: boolean; data: Order }>(`${this.apiUrl}/${id}`, {
      headers: this.authService.getAuthHeaders()
    });
  }

  // Manager Protected: Update status or notes
  updateOrder(
    id: string,
    updateData: { status?: 'opened' | 'closed'; managerNotes?: any; deleteManagerNoteIndex?: number }
  ): Observable<{ success: boolean; message: string; data: Order }> {
    return this.http.patch<{ success: boolean; message: string; data: Order }>(
      `${this.apiUrl}/${id}`,
      updateData,
      { headers: this.authService.getAuthHeaders() }
    ).pipe(tap(() => this.dataRefresh.notify()));
  }

  // Manager Protected: Summary statistics for dashboard
  getDashboardStats(): Observable<{ success: boolean; data: DashboardStats }> {
    return this.http.get<{ success: boolean; data: DashboardStats }>(
      `${this.apiUrl}/stats/summary`,
      { headers: this.authService.getAuthHeaders() }
    );
  }
}
