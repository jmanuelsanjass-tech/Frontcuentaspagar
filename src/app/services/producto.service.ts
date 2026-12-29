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
  peso: number | null;
  precio: number;
  stock: number;
  stockMin: number;
  costoUnitario: number;
  unidadMedida: string;
  idProductoVariant: number | null;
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
  peso: number | null;
  precio: number;
  stock: number;
  stockMin: number;
  costoUnitario: number;
  unidadMedida: string;
  estado: string;
  activo: boolean;
  idProveedor: number | null;
  idProductoVariant: number | null;
}

export interface ProductoImportRequest {
  codigoBarras: string;
  descripcion: string | null;
  stock: number;
  stockMin: number;
  costoUnitario: number;
  precio: number;
  Utilida: number;
}

@Injectable({
  providedIn: 'root'
})
export class InventarioProductoService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/inventarios`;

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

  crearMasivo(producto: ProductoImportRequest): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/carga-masiva`,
      producto,
      { withCredentials: true }
    );
  }

  actualizar(
    id: number,
    producto: ProductoRequest
  ): Observable<ProductoResponse> {

    return this.http.put<ProductoResponse>(
      `${this.apiUrl}/${id}`,
      producto,
      { withCredentials: true }
    );
  }
}

export { InventarioProductoService as ProductoService };