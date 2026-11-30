import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ProveedorAlmacen, ProveedorAlmacenRequest } from '../models/proveedor-almacen.model';

@Injectable({ providedIn: 'root' })
export class ProveedorAlmacenService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/proveedor-almacen`;

  listar(idProveedor?: number): Observable<ProveedorAlmacen[]> {
    let params = new HttpParams();
    if (idProveedor !== undefined) params = params.set('idProveedor', idProveedor);
    return this.http.get<ProveedorAlmacen[]>(this.apiUrl, { params });
  }

  crear(request: ProveedorAlmacenRequest): Observable<ProveedorAlmacen> {
    return this.http.post<ProveedorAlmacen>(this.apiUrl, request);
  }

  actualizar(id: number, request: ProveedorAlmacenRequest): Observable<ProveedorAlmacen> {
    return this.http.put<ProveedorAlmacen>(`${this.apiUrl}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}