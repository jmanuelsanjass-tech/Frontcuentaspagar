import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AtributoProducto,
  AtributoProductoRequest,
  AtributoValor,
  AtributoValorRequest,
  ProductoVariante,
  ProductoVarianteAtributo,
  ProductoVarianteAtributoRequest,
  ProductoVarianteRequest,
} from '../models/producto-variante.model';

@Injectable({ providedIn: 'root' })
export class ProductoVarianteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api`;
  private readonly options = { withCredentials: true };

  listarVariantes(): Observable<ProductoVariante[]> {
    return this.http.get<ProductoVariante[]>(`${this.apiUrl}/producto-variantes`, this.options);
  }

  crearVariante(request: ProductoVarianteRequest): Observable<ProductoVariante> {
    return this.http.post<ProductoVariante>(`${this.apiUrl}/producto-variantes`, request, this.options);
  }

  actualizarVariante(id: number, request: ProductoVarianteRequest): Observable<ProductoVariante> {
    return this.http.put<ProductoVariante>(`${this.apiUrl}/producto-variantes/${id}`, request, this.options);
  }

  eliminarVariante(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/producto-variantes/${id}`, this.options);
  }

  listarAtributos(): Observable<AtributoProducto[]> {
    return this.http.get<AtributoProducto[]>(`${this.apiUrl}/atributos-producto`, this.options);
  }

  crearAtributo(request: AtributoProductoRequest): Observable<AtributoProducto> {
    return this.http.post<AtributoProducto>(`${this.apiUrl}/atributos-producto`, request, this.options);
  }

  actualizarAtributo(id: number, request: AtributoProductoRequest): Observable<AtributoProducto> {
    return this.http.put<AtributoProducto>(`${this.apiUrl}/atributos-producto/${id}`, request, this.options);
  }

  eliminarAtributo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/atributos-producto/${id}`, this.options);
  }

  listarValores(): Observable<AtributoValor[]> {
    return this.http.get<AtributoValor[]>(`${this.apiUrl}/atributo-valores`, this.options);
  }

  crearValor(request: AtributoValorRequest): Observable<AtributoValor> {
    return this.http.post<AtributoValor>(`${this.apiUrl}/atributo-valores`, request, this.options);
  }

  actualizarValor(id: number, request: AtributoValorRequest): Observable<AtributoValor> {
    return this.http.put<AtributoValor>(`${this.apiUrl}/atributo-valores/${id}`, request, this.options);
  }

  eliminarValor(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/atributo-valores/${id}`, this.options);
  }

  listarAtributosVariante(): Observable<ProductoVarianteAtributo[]> {
    return this.http.get<ProductoVarianteAtributo[]>(`${this.apiUrl}/producto-variante-atributos`, this.options);
  }

  asignarAtributo(request: ProductoVarianteAtributoRequest): Observable<ProductoVarianteAtributo> {
    return this.http.post<ProductoVarianteAtributo>(`${this.apiUrl}/producto-variante-atributos`, request, this.options);
  }

  quitarAtributo(idVariante: number, idValor: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/producto-variante-atributos/${idVariante}/${idValor}`,
      this.options,
    );
  }
}