import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MovimientoCaja, MovimientoCajaRequest } from '../models/movimiento-caja.model';

@Injectable({ providedIn: 'root' })
export class MovimientoCajaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/movimientos-caja`;

  listarPorTurno(turnoId: number): Observable<MovimientoCaja[]> {
    const params = new HttpParams().set('turnoId', turnoId);
    return this.http.get<MovimientoCaja[]>(this.apiUrl, { params });
  }

  crear(request: MovimientoCajaRequest): Observable<MovimientoCaja> {
    return this.http.post<MovimientoCaja>(this.apiUrl, request);
  }

  actualizar(id: number, request: MovimientoCajaRequest): Observable<MovimientoCaja> {
    return this.http.put<MovimientoCaja>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
