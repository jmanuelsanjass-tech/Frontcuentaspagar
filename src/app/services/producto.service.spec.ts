import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ProductoRequest, ProductoService } from './producto.service';

describe('ProductoService', () => {
  let service: ProductoService;
  let http: HttpTestingController;

  const producto: ProductoRequest = {
    codigoProducto: 'ARROZ-001',
    codigoBarras: '7501234567890',
    nombre: 'Arroz',
    descripcion: null,
    peso: 1.25,
    precio: 32.5,
    stock: 8,
    stockMin: 2,
    costoUnitario: 20,
    unidadMedida: 'KG',
    estado: 'activo',
    activo: true,
    idProveedor: null,
    idProductoVariant: 4,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ProductoService,
      ],
    });
    service = TestBed.inject(ProductoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates inventory products with the expanded inventory payload', () => {
    service.crear(producto).subscribe();

    const request = http.expectOne((candidate) =>
      candidate.url.endsWith('/api/inventarios'),
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(producto);
    request.flush({});
  });

  it('updates inventory products through the inventory CRUD route', () => {
    service.actualizar(12, producto).subscribe();

    const request = http.expectOne((candidate) =>
      candidate.url.endsWith('/api/inventarios/12'),
    );
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(producto);
    request.flush({});
  });
});
