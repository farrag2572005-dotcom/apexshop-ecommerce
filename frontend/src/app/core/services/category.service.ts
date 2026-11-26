import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Category } from '../models/category.model';
import { AuthService } from './auth.service';
import { DataRefreshService } from './data-refresh.service';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = '/api/categories';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private dataRefresh: DataRefreshService
  ) {}

  getCategories(): Observable<{ success: boolean; data: Category[] }> {
    return this.http.get<{ success: boolean; data: Category[] }>(this.apiUrl);
  }

  getCategoryById(id: string): Observable<{ success: boolean; data: Category }> {
    return this.http.get<{ success: boolean; data: Category }>(`${this.apiUrl}/${id}`);
  }

  createCategory(categoryData: Partial<Category>): Observable<{ success: boolean; data: Category }> {
    return this.http.post<{ success: boolean; data: Category }>(
      this.apiUrl,
      categoryData,
      { headers: this.authService.getAuthHeaders() }
    ).pipe(tap(() => this.dataRefresh.notify()));
  }

  updateCategory(id: string, categoryData: Partial<Category>): Observable<{ success: boolean; data: Category }> {
    return this.http.put<{ success: boolean; data: Category }>(
      `${this.apiUrl}/${id}`,
      categoryData,
      { headers: this.authService.getAuthHeaders() }
    ).pipe(tap(() => this.dataRefresh.notify()));
  }

  deleteCategory(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/${id}`,
      { headers: this.authService.getAuthHeaders() }
    ).pipe(tap(() => this.dataRefresh.notify()));
  }
}
