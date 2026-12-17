import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Turno, TurnoRequest } from '../models/turno.model';

@Injectable({ providedIn: 'root' })
export class TurnoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/turnos`;

  listarPorCaja(cajaId: number): Observable<Turno[]> {
    const params = new HttpParams().set('cajaId', cajaId);
    return this.http.get<Turno[]>(this.apiUrl, { params });
  }

  obtener(id: number): Observable<Turno> {
    return this.http.get<Turno>(`${this.apiUrl}/${id}`);
  }

  crear(request: TurnoRequest): Observable<Turno> {
    return this.http.post<Turno>(this.apiUrl, request);
  }

  actualizar(id: number, request: TurnoRequest): Observable<Turno> {
    return this.http.put<Turno>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
