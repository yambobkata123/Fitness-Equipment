import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Equipment,
  EquipmentInput,
  EquipmentListResponse,
  EquipmentResponse
} from './models';

const API_URL = 'http://localhost:3000/api/equipment';

@Injectable({ providedIn: 'root' })
export class EquipmentService {
  private readonly http = inject(HttpClient);

  list(search = '', category = ''): Observable<EquipmentListResponse> {
    let params = new HttpParams();
    if (search.trim()) params = params.set('search', search.trim());
    if (category) params = params.set('category', category);
    return this.http.get<EquipmentListResponse>(API_URL, { params });
  }

  getById(id: string): Observable<EquipmentResponse> {
    return this.http.get<EquipmentResponse>(`${API_URL}/${encodeURIComponent(id)}`);
  }

  myListings(): Observable<EquipmentListResponse> {
    return this.http.get<EquipmentListResponse>(`${API_URL}/mine`);
  }

  create(input: EquipmentInput): Observable<EquipmentResponse> {
    return this.http.post<EquipmentResponse>(API_URL, input);
  }

  update(id: string, input: EquipmentInput): Observable<EquipmentResponse> {
    return this.http.patch<EquipmentResponse>(`${API_URL}/${encodeURIComponent(id)}`, input);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${encodeURIComponent(id)}`);
  }

  toInput(item: Equipment): EquipmentInput {
    const { name, description, brand, category, condition, price, imageUrl, location } = item;
    return {
      name,
      description,
      brand,
      category,
      condition,
      price,
      discountPrice: item.discountPrice ?? null,
      imageUrl,
      location
    };
  }
}
