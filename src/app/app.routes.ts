import { Routes } from '@angular/router';
import { AuthGuard } from './auth/auth.guard';
import { ProveedorListComponent } from './proveedores/proveedor-list.component';
import { ProveedorFormComponent } from './proveedores/proveedor-form.component';

export const routes: Routes = [

  {
    path: '',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./menu-principal.component')
        .then(m => m.MenuPrincipalComponent)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login.component')
        .then(m => m.LoginComponent)
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./auth/register.component')
        .then(m => m.RegisterComponent)
  },

  {
    path: 'ventas/reportes',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'sales' },
    loadComponent: () =>
      import('./ventas/ventas-reporte.component')
        .then(m => m.VentasReporteComponent)
  },

  {
    path: 'ventas',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'sales' },
    loadComponent: () =>
      import('./ventas/venta-form.component')
        .then(m => m.VentaFormComponent)
  },

  {
    path: 'cajas/conteos',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'cajas' },
    loadComponent: () =>
      import('./conteo-denominacion.component')
        .then(m => m.ConteoDenominacionComponent)
  },

  {
    path: 'cajas/cortes',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'cajas' },
    loadComponent: () =>
      import('./corte-diario.component')
        .then(m => m.CorteDiarioComponent)
  },

  {
    path: 'cajas/cortes-mensuales',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'cajas' },
    loadComponent: () =>
      import('./corte-mensual.component')
        .then(m => m.CorteMensualComponent)
  },

  {
    path: 'cajas/turnos',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'cajas' },
    loadComponent: () =>
      import('./turnos.component')
        .then(m => m.TurnosComponent)
  },

  {
    path: 'cajas/movimientos',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'cajas' },
    loadComponent: () =>
      import('./movimientos-caja.component')
        .then(m => m.MovimientosCajaComponent)
  },

  {
    path: 'cajas/cortes-semanales',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'cajas' },
    loadComponent: () =>
      import('./corte-semanal.component')
        .then(m => m.CorteSemanalComponent)
  },

  {
    path: 'cajas/asientos-correccion',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'cajas' },
    loadComponent: () =>
      import('./asientos-correccion.component')
        .then(m => m.AsientosCorreccionComponent)
  },

  {
    path: 'cajas',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'cajas' },
    loadComponent: () =>
      import('./cajas.component')
        .then(m => m.CajasComponent)
  },

  {
    path: 'proveedores',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'suppliers' },
    component: ProveedorListComponent
  },

  {
    path: 'proveedores/almacenes',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'suppliers' },
    loadComponent: () =>
      import('./almacenes.component')
        .then(m => m.AlmacenesComponent)
  },

  {
    path: 'proveedores/relaciones-almacenes',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'suppliers' },
    loadComponent: () =>
      import('./proveedores/proveedor-almacenes.component')
        .then(m => m.ProveedorAlmacenesComponent)
  },

  {
    path: 'proveedores/compras',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'suppliers' },
    loadComponent: () =>
      import('./proveedores/compras.component')
        .then(m => m.ComprasComponent)
  },

  {
    path: 'proveedores/nuevo',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'suppliers' },
    component: ProveedorFormComponent
  },

  {
    path: 'proveedores/editar/:id',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'suppliers' },
    component: ProveedorFormComponent
  },

  {
    path: 'productos',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'products' },
    loadComponent: () =>
      import('./productos.component')
        .then(m => m.ProductosComponent)
  },

  {
<<<<<<< HEAD
    path: 'productos/carga-masiva',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'products' },
    loadComponent: () =>
      import('./carga-masiva-productos.component')
        .then(m => m.CargaMasivaProductosComponent)
  },

  {
=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
    path: 'productos/variantes',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'products' },
    loadComponent: () =>
      import('./productos-variantes.component')
        .then(m => m.ProductosVariantesComponent)
  },

  {
    path: 'clientes',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'customers' },
    loadComponent: () =>
      import('./clientes/clientes.component')
        .then(m => m.ClientesComponent)
  },

  {
    path: 'usuarios',
    canActivate: [AuthGuard],
    data: { navigationItemId: 'users' },
    loadComponent: () =>
      import('./admin/usuarios.component')
        .then(m => m.UsuariosComponent)
  },

  /* ===== CONTABILIDAD ===== */

 {
   path: 'contabilidad',
   canActivate: [AuthGuard],
   data: { navigationItemId: 'accounting' },
   children: [

     {
         path: '',
         loadComponent: () =>
           import('./contabilidad/contabilidad.component')
             .then(m => m.ContabilidadComponent)
       },

     {
       path: 'cuentas-por-cobrar',
       loadComponent: () =>
         import('./cuentas-por-cobrar/cuentas-por-cobrar.component')
           .then(m => m.CuentasPorCobrarComponent)
     },

     {
       path: 'cuentas-por-pagar',
       loadComponent: () =>
         import('./cuentas-por-pagar/cuentas-por-pagar.component')
           .then(m => m.CuentasPorPagarComponent)
     },

     {
       path: 'facturas-proveedor',
       canActivate: [AuthGuard],
       loadComponent: () =>
         import('./facturas-proveedor.component')
           .then(m => m.FacturasProveedorComponent)
     },

     {
       path: 'ordenes-compra',
       canActivate: [AuthGuard],
       loadComponent: () =>
         import('./ordenes-compra.component')
           .then(m => m.OrdenesCompraComponent)
     },

     {
       path: 'recepciones-mercancia',
       canActivate: [AuthGuard],
       loadComponent: () =>
         import('./recepciones-mercancia.component')
           .then(m => m.RecepcionesMercanciaComponent)
     },

     {
       path: 'pagos',
       canActivate: [AuthGuard],
       loadComponent: () =>
         import('./pagos-proveedor.component')
           .then(m => m.PagosProveedorComponent)
     },

    {
      path: 'politicas-aprobacion',
      canActivate: [AuthGuard],
      loadComponent: () =>
        import('./politicas-aprobacion.component')
          .then(m => m.PoliticasAprobacionComponent)
    },

     ]
   },

  {
    path: 'empresas',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./empresas.component')
        .then(m => m.EmpresasComponent)
  },

  {
    path: '**',
    redirectTo: ''
  }

];