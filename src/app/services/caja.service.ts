import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Caja, CajaRequest } from '../models/caja.model';

@Injectable({ providedIn: 'root' })
export class CajaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/cajas`;

  listar(): Observable<Caja[]> {
    return this.http.get<Caja[]>(this.apiUrl);
  }

  crear(request: CajaRequest): Observable<Caja> {
    return this.http.post<Caja>(this.apiUrl, request);
  }

  actualizar(id: number, request: CajaRequest): Observable<Caja> {
    return this.http.put<Caja>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
