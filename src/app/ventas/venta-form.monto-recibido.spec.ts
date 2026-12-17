import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { BancoService } from '../services/banco.service';
import { ClienteService } from '../services/cliente.service';
import { ProductoBusquedaService } from '../services/producto-busqueda.service';
import { VentaService } from '../services/venta.service';
import { beforeEach, describe, expect, it } from 'vitest';
import { VentaFormComponent } from './venta-form.component';

describe('VentaFormComponent pago', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VentaFormComponent],
      providers: [
        provideRouter([]),
        { provide: BancoService, useValue: { listar: () => of([]) } },
        { provide: ClienteService, useValue: { listar: () => of([]), buscar: () => of([]) } },
        { provide: ProductoBusquedaService, useValue: { buscar: () => of([]) } },
        {
          provide: VentaService,
          useValue: {
            listar: () => of([]),
            obtenerPorId: () => of(null),
            crear: () => of(null),
            actualizar: () => of(null),
            eliminar: () => of(null),
          },
        },
      ],
    }).compileComponents();
  });

  it('inicia en cero en efectivo, usa el total en tarjeta y vuelve a cero en efectivo', () => {
    const fixture = TestBed.createComponent(VentaFormComponent);
    const component = fixture.componentInstance;
    component.lineas.set([{
      idProducto: 1,
      codigoBarras: '7501234567890',
      nombreProducto: 'Producto',
      cantidad: 1,
      precioUnitario: 100,
    }]);
    fixture.detectChanges();

    expect(component.form.controls.montoRecibido.value).toBe(0);

    component.form.controls.tipoMoneda.setValue('Tarjeta de Credito');
    fixture.detectChanges();
    expect(component.form.controls.montoRecibido.value).toBe(component.totalVenta());

    component.form.controls.tipoMoneda.setValue('Pesos');
    fixture.detectChanges();
    expect(component.form.controls.montoRecibido.value).toBe(0);

    component.form.controls.montoRecibido.setValue(150);
    fixture.detectChanges();
    expect(component.form.controls.montoRecibido.value).toBe(150);
  });

  it('muestra subtotal más IVA sin duplicarlo en el total de la venta', () => {
    const fixture = TestBed.createComponent(VentaFormComponent);
    const component = fixture.componentInstance;
    component.lineas.set([{
      idProducto: 1,
      codigoBarras: '7501234567890',
      nombreProducto: 'Producto',
      cantidad: 1,
      precioUnitario: 100,
    }]);
    fixture.detectChanges();

    expect(component.subtotal()).toBe(100);
    expect(component.ivaCalculado()).toBe(16);
    expect(component.subtotalConIva()).toBe(116);
    expect(component.totalVenta()).toBe(116);
  });

  it('usa el precio del producto seleccionado en el renglón de venta', () => {
    const fixture = TestBed.createComponent(VentaFormComponent);
    const component = fixture.componentInstance;
    const producto = {
      idProducto: 1,
      codigoProducto: 'PROD-001',
      codigoBarras: '7501234567890',
      nombre: 'Producto',
      descripcion: null,
      categoria: 'Abarrotes',
      precio: 89.5,
      stock: 5,
    };

    component.seleccionarProducto(producto);
    component.detalleForm.controls.cantidad.setValue(2);
    component.detalleForm.controls.precioUnitario.setValue(1);
    component.agregarProducto();

    expect(component.lineas()[0].precioUnitario).toBe(89.5);
    expect(component.precioConIva(component.lineas()[0].precioUnitario)).toBe(104);
    expect(component.precioConIva(16.56 / 1.16)).toBe(17);
    expect(component.importeLinea(component.lineas()[0])).toBe(179);
    expect(component.importeLineaConIva(component.lineas()[0])).toBe(208);
    expect(component.ivaCalculado()).toBe(33.28);
    expect(component.subtotalConIva()).toBe(213);
    expect(component.totalVenta()).toBe(213);
  });

  it('calcula el importe con el precio unitario mostrado con IVA', () => {
    const component = TestBed.createComponent(VentaFormComponent).componentInstance;
    const linea = {
      idProducto: 1,
      codigoBarras: '7501234567890',
      nombreProducto: 'Producto',
      cantidad: 17,
      precioUnitario: 100 / 1.16,
    };

    expect(component.precioConIva(linea.precioUnitario)).toBe(100);
    expect(component.importeLineaConIva(linea)).toBe(1700);
  });

  it('calcula IVA al 16% sobre los importes de tabla que ya incluyen IVA', () => {
    const fixture = TestBed.createComponent(VentaFormComponent);
    const component = fixture.componentInstance;
    component.lineas.set([
      {
        idProducto: 1,
        codigoBarras: '7501234567890',
        nombreProducto: 'Producto',
        cantidad: 17,
        precioUnitario: 100 / 1.16,
      },
      {
        idProducto: 2,
        codigoBarras: '7501234567891',
        nombreProducto: 'Otro producto',
        cantidad: 17,
        precioUnitario: 1 / 1.16,
      },
    ]);
    fixture.detectChanges();

    expect(component.importeTotalConIva()).toBe(1717);
    expect(component.ivaCalculado()).toBe(274.72);
    expect(component.form.controls.iva.value).toBe(274.72);
  });
});
