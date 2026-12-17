import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface RecepcionMercancia {
  id: string;
  empresaId: string;
  numeroRecepcion: string;
  ordenCompraId: string;
  fechaRecepcion: string;
  recibidoPor: string;
  creadoEn: string;
}

export interface RecepcionMercanciaRequest {
  empresaId: string;
  numeroRecepcion: string;
  ordenCompraId: string;
  fechaRecepcion: string;
  recibidoPor: string;
}

@Injectable({ providedIn: 'root' })
export class RecepcionMercanciaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/recepciones-mercancia`;

  listar(): Observable<RecepcionMercancia[]> {
    return this.http.get<RecepcionMercancia[]>(this.apiUrl);
  }

  obtener(id: string): Observable<RecepcionMercancia> {
    return this.http.get<RecepcionMercancia>(`${this.apiUrl}/${id}`);
  }

  crear(request: RecepcionMercanciaRequest): Observable<RecepcionMercancia> {
    return this.http.post<RecepcionMercancia>(this.apiUrl, request);
  }

  actualizar(id: string, request: RecepcionMercanciaRequest): Observable<RecepcionMercancia> {
    return this.http.put<RecepcionMercancia>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
