import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface FacturaProveedor {
  id: string;
  empresaId: string;
  numeroFactura: string;
  proveedorId: number;
  fechaFactura: string;
  fechaVencimiento: string;
  moneda: string;
  ordenCompraId: string | null;
  recepcionId: string | null;
  montoNeto: number;
  montoImpuestos: number;
  montoTotal: number;
  montoPagado: number;
  saldoPendiente: number;
  estado: string;
  estadoConciliacion: string;
  aprobadoPagoPor: string | null;
  aprobadoPagoEn: string | null;
  creadoEn: string;
  creadoPor: number;
}

export interface FacturaProveedorRequest {
  empresaId: string;
  numeroFactura: string;
  proveedorId: number;
  fechaFactura: string;
  fechaVencimiento: string;
  moneda: string;
  ordenCompraId: string | null;
  recepcionId: string | null;
  montoNeto: number;
  montoImpuestos: number;
  montoTotal: number;
  creadoPor: number;
}

@Injectable({ providedIn: 'root' })
export class FacturaProveedorService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/facturas-proveedor`;

  listar(): Observable<FacturaProveedor[]> {
    return this.http.get<FacturaProveedor[]>(this.apiUrl);
  }

  obtener(id: string): Observable<FacturaProveedor> {
    return this.http.get<FacturaProveedor>(`${this.apiUrl}/${id}`);
  }

  crear(request: FacturaProveedorRequest): Observable<FacturaProveedor> {
    return this.http.post<FacturaProveedor>(this.apiUrl, request);
  }

  actualizar(id: string, request: FacturaProveedorRequest): Observable<FacturaProveedor> {
    return this.http.put<FacturaProveedor>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
