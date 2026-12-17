import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type TipoTransaccionAprobacion = 'FACTURA' | 'PAGO';

export interface PoliticaAprobacion {
  id: string;
  empresaId: string;
  tipoTransaccion: TipoTransaccionAprobacion;
  montoMinimo: number;
  montoMaximo: number | null;
  rolRequerido: string;
  ordenSecuencia: number;
  activo: boolean;
}

export interface PoliticaAprobacionRequest {
  empresaId: string;
  tipoTransaccion: TipoTransaccionAprobacion;
  montoMinimo: number;
  montoMaximo: number | null;
  rolRequerido: string;
  ordenSecuencia: number;
  activo: boolean;
}

@Injectable({ providedIn: 'root' })
export class PoliticaAprobacionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/politicas-aprobacion`;

  listar(): Observable<PoliticaAprobacion[]> {
    return this.http.get<PoliticaAprobacion[]>(this.apiUrl);
  }

  obtener(id: string): Observable<PoliticaAprobacion> {
    return this.http.get<PoliticaAprobacion>(`${this.apiUrl}/${id}`);
  }

  crear(request: PoliticaAprobacionRequest): Observable<PoliticaAprobacion> {
    return this.http.post<PoliticaAprobacion>(this.apiUrl, request);
  }

  actualizar(id: string, request: PoliticaAprobacionRequest): Observable<PoliticaAprobacion> {
    return this.http.put<PoliticaAprobacion>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
