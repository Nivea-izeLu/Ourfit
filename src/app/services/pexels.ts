import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
@Injectable({ providedIn: 'root' })
export class PexelsService {
  private http = inject(HttpClient);
  buscarFotos(query: string, page: number = 1) {
    return this.http.get<any>(`${environment.apiUrl}/pexels/search`, { params: { query: query.trim(), page: String(page) } });
  }
}
