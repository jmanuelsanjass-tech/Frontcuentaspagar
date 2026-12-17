import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ConteoDenominacion, ConteoDenominacionRequest } from '../models/conteo-denominacion.model';

@Injectable({ providedIn: 'root' })
export class ConteoDenominacionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/conteos-denominacion`;

  listarPorTurno(turnoId: number): Observable<ConteoDenominacion[]> {
    const params = new HttpParams().set('turnoId', turnoId);
    return this.http.get<ConteoDenominacion[]>(this.apiUrl, { params });
  }

  crear(request: ConteoDenominacionRequest): Observable<ConteoDenominacion> {
    return this.http.post<ConteoDenominacion>(this.apiUrl, request);
  }

  actualizar(id: number, request: ConteoDenominacionRequest): Observable<ConteoDenominacion> {
    return this.http.put<ConteoDenominacion>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
