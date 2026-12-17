import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CorteSemanal, CorteSemanalRequest } from '../models/corte-semanal.model';

@Injectable({ providedIn: 'root' })
export class CorteSemanalService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/cortes-semanales`;

  listarPorSucursal(sucursalId: number): Observable<CorteSemanal[]> {
    const params = new HttpParams().set('sucursalId', sucursalId);
    return this.http.get<CorteSemanal[]>(this.apiUrl, { params });
  }

  crear(request: CorteSemanalRequest): Observable<CorteSemanal> {
    return this.http.post<CorteSemanal>(this.apiUrl, request);
  }

  actualizar(id: number, request: CorteSemanalRequest): Observable<CorteSemanal> {
    return this.http.put<CorteSemanal>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
