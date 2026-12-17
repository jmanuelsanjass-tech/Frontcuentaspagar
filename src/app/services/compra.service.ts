import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Compra, CompraRequest, DetalleCompra, DetalleCompraRequest } from '../models/compra.model';

@Injectable({ providedIn: 'root' })
export class CompraService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api`;

  listarCompras(): Observable<Compra[]> {
    return this.http.get<Compra[]>(`${this.apiUrl}/compras`);
  }

  obtenerCompra(id: number): Observable<Compra> {
    return this.http.get<Compra>(`${this.apiUrl}/compras/${id}`);
  }

  crearCompra(request: CompraRequest): Observable<Compra> {
    return this.http.post<Compra>(`${this.apiUrl}/compras`, request);
  }

  actualizarCompra(id: number, request: CompraRequest): Observable<Compra> {
    return this.http.put<Compra>(`${this.apiUrl}/compras/${id}`, request);
  }

  eliminarCompra(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/compras/${id}`);
  }

  listarDetalles(idCompra: number): Observable<DetalleCompra[]> {
    return this.http.get<DetalleCompra[]>(`${this.apiUrl}/compras/${idCompra}/detalles`);
  }

  crearDetalle(request: DetalleCompraRequest): Observable<DetalleCompra> {
    return this.http.post<DetalleCompra>(`${this.apiUrl}/detalle-compras`, request);
  }

  actualizarDetalle(id: number, request: DetalleCompraRequest): Observable<DetalleCompra> {
    return this.http.put<DetalleCompra>(`${this.apiUrl}/detalle-compras/${id}`, request);
  }

  eliminarDetalle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/detalle-compras/${id}`);
  }
}