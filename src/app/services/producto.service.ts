import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ProductoResponse {
  idProducto: number;
  codigoProducto: string;
  codigoBarras: string;
  nombre: string;
  descripcion: string | null;
  marca: string | null;
  precio: number;
  stock: number;
  unidadMedida: string;
  estado: string | null;
  activo: boolean;
  fechaRegistro: string | null;
  creadoEn: string;
  actualizadoEn: string;
  fechaAuditoria: string | null;
  usuarioAuditoria: string | null;
  qrCode: string | null;
  idProveedor: number | null;
  proveedor?: { idProveedor: number; nombre: string } | null;
  nombreProveedor?: string;
}

export interface ProductoRequest {
  codigoProducto: string;
  codigoBarras: string;
  nombre: string;
  descripcion: string | null;
  marca: string | null;
  precio: number;
  stock: number;
  unidadMedida: string;
  estado: string;
  activo: boolean;
  idProveedor: number | null;
}

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/productos`;

  listar(): Observable<ProductoResponse[]> {
    return this.http.get<ProductoResponse[]>(
      this.apiUrl,
      { withCredentials: true }
    );
  }

  crear(
    producto: ProductoRequest
  ): Observable<ProductoResponse> {

    return this.http.post<ProductoResponse>(
      this.apiUrl,
      producto,
      { withCredentials: true }
    );
  }

  actualizar(
    id: number,
    producto: ProductoRequest
  ): Observable<ProductoResponse> {

    return this.http.put<ProductoResponse>(
      `${this.apiUrl}/id/${id}`,
      producto,
      { withCredentials: true }
    );
  }
}