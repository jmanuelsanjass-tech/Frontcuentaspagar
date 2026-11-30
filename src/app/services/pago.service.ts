import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type EstadoPago = 'PENDIENTE' | 'APROBADO' | 'ENVIADO' | 'CONFIRMADO' | 'FALLIDO' | 'CANCELADO';
export type MetodoPagoProveedor = 'TRANSFERENCIA' | 'CHEQUE' | 'EFECTIVO' | 'TARJETA' | 'COMPENSACION';

export interface PagoProveedor {
  id: string;
  empresaId: string;
  numeroPago: string;
  proveedorId: number;
  facturaId: string | null;
  fechaPago: string;
  monto: number;
  moneda: string;
  metodoPago: MetodoPagoProveedor;
  referencia: string | null;
  estado: EstadoPago;
  aprobadoPor: string;
  ejecutadoPor: string | null;
  creadoEn: string;
}

export interface PagoProveedorRequest {
  empresaId: string;
  numeroPago: string;
  proveedorId: number;
  facturaId: string | null;
  fechaPago: string;
  monto: number;
  moneda: string;
  metodoPago: MetodoPagoProveedor;
  referencia: string | null;
  estado: EstadoPago;
  aprobadoPor: string;
  ejecutadoPor: string | null;
}

@Injectable({ providedIn: 'root' })
export class PagoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/pagos`;

  listar(): Observable<PagoProveedor[]> {
    return this.http.get<PagoProveedor[]>(this.apiUrl);
  }

  obtener(id: string): Observable<PagoProveedor> {
    return this.http.get<PagoProveedor>(`${this.apiUrl}/${id}`);
  }

  crear(request: PagoProveedorRequest): Observable<PagoProveedor> {
    return this.http.post<PagoProveedor>(this.apiUrl, request);
  }

  actualizar(id: string, request: PagoProveedorRequest): Observable<PagoProveedor> {
    return this.http.put<PagoProveedor>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
