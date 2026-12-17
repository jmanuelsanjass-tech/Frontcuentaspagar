import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CorteMensual, CorteMensualRequest } from '../models/corte-mensual.model';

@Injectable({ providedIn: 'root' })
export class CorteMensualService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/cortes-mensuales`;

  listarPorSucursal(sucursalId: number): Observable<CorteMensual[]> {
    const params = new HttpParams().set('sucursalId', sucursalId);
    return this.http.get<CorteMensual[]>(this.apiUrl, { params });
  }

  crear(request: CorteMensualRequest): Observable<CorteMensual> {
    return this.http.post<CorteMensual>(this.apiUrl, request);
  }

  actualizar(id: number, request: CorteMensualRequest): Observable<CorteMensual> {
    return this.http.put<CorteMensual>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
