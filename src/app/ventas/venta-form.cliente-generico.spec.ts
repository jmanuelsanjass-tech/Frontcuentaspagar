import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Cliente } from '../models/cliente.model';
import { BancoService } from '../services/banco.service';
import { ClienteService } from '../services/cliente.service';
import { ProductoBusquedaService } from '../services/producto-busqueda.service';
import { VentaService } from '../services/venta.service';
import { beforeEach, describe, expect, it } from 'vitest';
import { VentaFormComponent } from './venta-form.component';

describe('VentaFormComponent cliente predeterminado', () => {
  const clienteGenerico: Cliente = {
    idCliente: 84,
    nombre: 'CLIENTE GENÉRICO',
    telefono: '',
    correo: '',
    direccion: null,
    estadoDireccion: '',
    fechaRegistro: null,
    estado: 'activo',
    historialCompras: null,
    fechaAuditoria: null,
    usuarioAuditoria: null,
    qrCode: null,
    limiteCredito: 0,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VentaFormComponent],
      providers: [
        provideRouter([]),
        { provide: BancoService, useValue: { listar: () => of([]) } },
        {
          provide: ClienteService,
          useValue: {
            listar: () => of([]),
            buscar: () => of([clienteGenerico]),
          },
        },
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

  it('selecciona el cliente GENERICO al cargar y al iniciar una nueva venta', () => {
    const fixture = TestBed.createComponent(VentaFormComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.form.controls.clienteId.value).toBe(84);
    expect(component.busquedaCliente.value).toBe('CLIENTE GENÉRICO');

    component.nuevaVenta();

    expect(component.form.controls.clienteId.value).toBe(84);
    expect(component.busquedaCliente.value).toBe('CLIENTE GENÉRICO');
  });
});
