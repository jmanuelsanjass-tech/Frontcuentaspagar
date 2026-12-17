import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface OrdenCompra {
  id: string;
  empresaId: string;
  numeroOc: string;
  proveedorId: number;
  fechaOrden: string;
  estado: 'BORRADOR' | 'APROBADA' | 'CERRADA' | 'CANCELADA';
  moneda: string;
  montoTotal: number;
  solicitadoPor: string;
  aprobadoPor: string | null;
  aprobadoEn: string | null;
  creadoEn: string;
}

export interface OrdenCompraRequest {
  empresaId: string;
  numeroOc: string;
  proveedorId: number;
  fechaOrden: string;
  estado: 'BORRADOR' | 'APROBADA' | 'CERRADA' | 'CANCELADA';
  moneda: string;
  montoTotal: number;
  solicitadoPor: string;
  aprobadoPor: string | null;
}

@Injectable({ providedIn: 'root' })
export class OrdenCompraService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/ordenes-compra`;

  listar(): Observable<OrdenCompra[]> {
    return this.http.get<OrdenCompra[]>(this.apiUrl);
  }

  obtener(id: string): Observable<OrdenCompra> {
    return this.http.get<OrdenCompra>(`${this.apiUrl}/${id}`);
  }

  crear(request: OrdenCompraRequest): Observable<OrdenCompra> {
    return this.http.post<OrdenCompra>(this.apiUrl, request);
  }

  actualizar(id: string, request: OrdenCompraRequest): Observable<OrdenCompra> {
    return this.http.put<OrdenCompra>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
