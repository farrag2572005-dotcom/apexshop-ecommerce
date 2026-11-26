import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Item } from '../models/item.model';
import { AuthService } from './auth.service';
import { DataRefreshService } from './data-refresh.service';

@Injectable({
  providedIn: 'root'
})
export class ItemService {
  private apiUrl = '/api/items';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private dataRefresh: DataRefreshService
  ) {}

  getItems(params?: { category?: string; search?: string }): Observable<{ success: boolean; data: Item[] }> {
    let httpParams = new HttpParams();
    if (params?.category) {
      httpParams = httpParams.set('category', params.category);
    }
    if (params?.search) {
      httpParams = httpParams.set('search', params.search);
    }

    // Attach headers if token exists so manager can view quantities
    const headers = this.authService.getAuthHeaders();

    return this.http.get<{ success: boolean; data: Item[] }>(this.apiUrl, {
      params: httpParams,
      headers
    });
  }

  getItemById(id: string): Observable<{ success: boolean; data: Item }> {
    const headers = this.authService.getAuthHeaders();
    return this.http.get<{ success: boolean; data: Item }>(`${this.apiUrl}/${id}`, { headers });
  }

  createItem(itemData: Partial<Item>): Observable<{ success: boolean; data: Item }> {
    return this.http.post<{ success: boolean; data: Item }>(
      this.apiUrl,
      itemData,
      { headers: this.authService.getAuthHeaders() }
    ).pipe(tap(() => this.dataRefresh.notify()));
  }

  updateItem(id: string, itemData: Partial<Item>): Observable<{ success: boolean; data: Item }> {
    return this.http.put<{ success: boolean; data: Item }>(
      `${this.apiUrl}/${id}`,
      itemData,
      { headers: this.authService.getAuthHeaders() }
    ).pipe(tap(() => this.dataRefresh.notify()));
  }

  deleteItem(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/${id}`,
      { headers: this.authService.getAuthHeaders() }
    ).pipe(tap(() => this.dataRefresh.notify()));
  }
}
