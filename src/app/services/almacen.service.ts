import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Almacen, AlmacenRequest, InventarioAlmacen, InventarioAlmacenRequest } from '../models/almacen.model';

@Injectable({ providedIn: 'root' })
export class AlmacenService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api`;

  listarAlmacenes(): Observable<Almacen[]> {
    return this.http.get<Almacen[]>(`${this.apiUrl}/almacenes`);
  }

  crearAlmacen(request: AlmacenRequest): Observable<Almacen> {
    return this.http.post<Almacen>(`${this.apiUrl}/almacenes`, request);
  }

  actualizarAlmacen(id: number, request: AlmacenRequest): Observable<Almacen> {
    return this.http.put<Almacen>(`${this.apiUrl}/almacenes/${id}`, request);
  }

  eliminarAlmacen(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/almacenes/${id}`);
  }

  listarInventario(): Observable<InventarioAlmacen[]> {
    return this.http.get<InventarioAlmacen[]>(`${this.apiUrl}/inventario-almacen`);
  }

  crearInventario(request: InventarioAlmacenRequest): Observable<InventarioAlmacen> {
    return this.http.post<InventarioAlmacen>(`${this.apiUrl}/inventario-almacen`, request);
  }

  actualizarInventario(id: number, request: InventarioAlmacenRequest): Observable<InventarioAlmacen> {
    return this.http.put<InventarioAlmacen>(`${this.apiUrl}/inventario-almacen/${id}`, request);
  }

  eliminarInventario(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/inventario-almacen/${id}`);
  }
}