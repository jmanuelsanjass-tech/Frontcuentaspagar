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
<<<<<<< HEAD
  peso: number | null;
  precio: number;
  stock: number;
  stockMin: number;
  costoUnitario: number;
  unidadMedida: string;
  idProductoVariant: number | null;
=======
  marca: string | null;
  precio: number;
  stock: number;
  unidadMedida: string;
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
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
<<<<<<< HEAD
  peso: number | null;
  precio: number;
  stock: number;
  stockMin: number;
  costoUnitario: number;
=======
  marca: string | null;
  precio: number;
  stock: number;
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
  unidadMedida: string;
  estado: string;
  activo: boolean;
  idProveedor: number | null;
<<<<<<< HEAD
  idProductoVariant: number | null;
=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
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