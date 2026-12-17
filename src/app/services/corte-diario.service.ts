import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CorteDiario, CorteDiarioRequest } from '../models/corte-diario.model';

@Injectable({ providedIn: 'root' })
export class CorteDiarioService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/cortes-diarios`;

  listarPorCaja(cajaId: number): Observable<CorteDiario[]> {
    const params = new HttpParams().set('cajaId', cajaId);
    return this.http.get<CorteDiario[]>(this.apiUrl, { params });
  }

  crear(request: CorteDiarioRequest): Observable<CorteDiario> {
    return this.http.post<CorteDiario>(this.apiUrl, request);
  }

  actualizar(id: number, request: CorteDiarioRequest): Observable<CorteDiario> {
    return this.http.put<CorteDiario>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
