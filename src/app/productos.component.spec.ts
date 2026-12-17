import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductoResponse, ProductoRequest, ProductoService } from './services/producto.service';
import { ProductoBusquedaService } from './services/producto-busqueda.service';
import { ProveedorService } from './services/proveedor.service';
import { ProductosComponent } from './productos.component';

describe('ProductosComponent IVA', () => {
  let fixture: ComponentFixture<ProductosComponent>;
  let productosApi: ProductoResponse[];
  let inventarioService: {
    listar: ReturnType<typeof vi.fn>;
    crear: ReturnType<typeof vi.fn>;
    actualizar: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    productosApi = [];
    inventarioService = {
      listar: vi.fn(() => of(productosApi)),
      crear: vi.fn((_request: ProductoRequest) => of(productoBase())),
      actualizar: vi.fn((_id: number, _request: ProductoRequest) => of(productoBase())),
    };

    await TestBed.configureTestingModule({
      imports: [ProductosComponent],
      providers: [
        provideRouter([]),
        { provide: ProductoService, useValue: inventarioService },
        { provide: ProductoBusquedaService, useValue: { buscar: vi.fn(() => of([])) } },
        { provide: ProveedorService, useValue: { listar: vi.fn(() => of([])) } },
      ],
    }).compileComponents();
  });

  it('muestra en edición precio y costo recibidos por GET con IVA', () => {
    productosApi = [productoBase()];
    fixture = TestBed.createComponent(ProductosComponent);
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.edit-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(valorCampo('precio')).toBe('116');
    expect(valorCampo('costoUnitario')).toBe('58');
  });

  it('envía precio y costo sin IVA al crear por POST', () => {
    fixture = TestBed.createComponent(ProductosComponent);
    fixture.detectChanges();
    fixture.componentInstance.iniciarNuevo();
    fixture.detectChanges();
    completarFormulario();

    fixture.componentInstance.guardarProducto();

    expect(inventarioService.crear).toHaveBeenCalledWith(
      expect.objectContaining({ precio: 97.44, costoUnitario: 48.72 }),
    );
  });

  it('envía precio y costo sin IVA al actualizar por PUT', () => {
    productosApi = [productoBase()];
    fixture = TestBed.createComponent(ProductosComponent);
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.edit-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    completarFormulario();

    fixture.componentInstance.guardarProducto();

    expect(inventarioService.actualizar).toHaveBeenCalledWith(
      7,
      expect.objectContaining({ precio: 97.44, costoUnitario: 48.72 }),
    );
  });

  function valorCampo(id: string): string {
    return (fixture.nativeElement.querySelector(`#${id}`) as HTMLInputElement).value;
  }

  function completarFormulario(): void {
    establecerCampo('codigoBarras', '7501234567890');
    establecerCampo('nombre', 'Producto prueba');
    establecerCampo('precio', '116');
    establecerCampo('costoUnitario', '58');
    fixture.detectChanges();
  }

  function establecerCampo(id: string, value: string): void {
    const input = fixture.nativeElement.querySelector(`#${id}`) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  function productoBase(): ProductoResponse {
    return {
      idProducto: 7,
      codigoProducto: 'PROD-007',
      codigoBarras: '7500000000007',
      nombre: 'Producto base',
      descripcion: null,
      peso: null,
      precio: 100,
      stock: 5,
      stockMin: 1,
      costoUnitario: 50,
      unidadMedida: 'PIEZA',
      idProductoVariant: null,
      estado: 'activo',
      activo: true,
      fechaRegistro: '2026-01-01T00:00:00',
      creadoEn: '2026-01-01T00:00:00',
      actualizadoEn: '2026-01-01T00:00:00',
      fechaAuditoria: null,
      usuarioAuditoria: null,
      qrCode: null,
      idProveedor: null,
    };
  }
});
