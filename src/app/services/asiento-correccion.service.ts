import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AsientoCorreccion, AsientoCorreccionRequest, TipoCorte } from '../models/asiento-correccion.model';

@Injectable({ providedIn: 'root' })
export class AsientoCorreccionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/asientos-correccion`;

  listarPorCorte(tipoCorte: TipoCorte, corteId: number): Observable<AsientoCorreccion[]> {
    const params = new HttpParams().set('tipoCorte', tipoCorte).set('corteId', corteId);
    return this.http.get<AsientoCorreccion[]>(this.apiUrl, { params });
  }

  crear(request: AsientoCorreccionRequest): Observable<AsientoCorreccion> {
    return this.http.post<AsientoCorreccion>(this.apiUrl, request);
  }

  actualizar(id: number, request: AsientoCorreccionRequest): Observable<AsientoCorreccion> {
    return this.http.put<AsientoCorreccion>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
