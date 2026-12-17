import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Universo,
  UniversoActualizarRequest,
  UniversoRequest,
} from '../models/universo.model';

@Injectable({ providedIn: 'root' })
export class UniversoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/universo`;
  private readonly options = { withCredentials: true };

  listar(): Observable<Universo[]> {
    return this.http.get<Universo[]>(this.apiUrl, this.options);
  }

  obtener(id: number): Observable<Universo> {
    return this.http.get<Universo>(`${this.apiUrl}/${id}`, this.options);
  }

  crear(request: UniversoRequest): Observable<Universo> {
    return this.http.post<Universo>(this.apiUrl, request, this.options);
  }

  actualizar(id: number, request: UniversoRequest): Observable<Universo> {
    return this.http.put<Universo>(`${this.apiUrl}/${id}`, request, this.options);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.options);
  }

  actualizarPorNumeros(request: UniversoActualizarRequest): Observable<Universo> {
    return this.http.put<Universo>(
      `${this.apiUrl}/actualizar-por-numeros`,
      request,
      this.options,
    );
  }
}
