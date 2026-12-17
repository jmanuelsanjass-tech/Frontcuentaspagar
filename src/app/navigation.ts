export type NavigationItemId =
  | 'home'
  | 'suppliers'
  | 'sales'
  | 'products'
  | 'customers'
  | 'cajas'
  | 'accounting'
  | 'users'
  | 'companies'
  | 'politicas'; // <-- ¡Con la barra vertical!

export interface NavigationItem {
  id: NavigationItemId;
  label: string;
  path: string;
  title: string;
  description: string;
  action: string;
  icon: string;
  iconClass: string;
}

const moduleRoles: Record<
  Exclude<NavigationItemId, 'home'>,
  readonly string[]
> = {

  suppliers: ['ADMIN', 'INVENTARIOS'],

  sales: ['ADMIN', 'VENTAS'],

  cajas: ['ADMIN', 'VENTAS'],

  products: ['ADMIN', 'INVENTARIOS'],

  customers: ['ADMIN', 'VENTAS'],

  accounting: [
    'ADMIN',
    'CONTABILIDAD',
    'TESORERIA',
    'AUDITOR',
    'COMPRAS',
    'RECEPCION'
  ],

  users: ['ADMIN'],

  companies: ['ADMIN'],

  // ¡AGREGA ESTO!
  politicas: ['ADMIN'] 


  
};
export const navigationItems: readonly NavigationItem[] = [
  {
    id: 'home',
    label: 'Inicio',
    path: '/',
    title: 'Inicio',
    description: 'Regresa al menú principal.',
    action: 'Ir al inicio',
    icon: 'IN',
    iconClass: 'module-icon',
  },
    {
    id: 'sales',
    label: 'Ventas',
    path: '/ventas',
    title: 'Ventas',
    description: 'Registra productos, pagos y ventas.',
    action: 'Ir a ventas',
    icon: 'VE',
    iconClass: 'module-icon sales-icon',
  },
  {
    id: 'cajas',
    label: 'Corte de caja',
    path: '/cajas',
    title: 'Corte de caja',
    description: 'Administra cajas, fondos fijos y límites de efectivo.',
    action: 'Administrar cajas',
    icon: 'CJ',
    iconClass: 'module-icon sales-icon',
  },
  {
    id: 'suppliers',
    label: 'Proveedores',
    path: '/proveedores',
    title: 'Proveedores',
    description: 'Consulta y administra el directorio de proveedores.',
    action: 'Ir a proveedores',
    icon: 'PR',
    iconClass: 'module-icon suppliers-icon',
  },

  {
    id: 'products',
    label: 'Inventario',
    path: '/productos',
    title: 'Inventario',
    description: 'Consulta y administra el inventario de productos.',
    action: 'Ir a Inventario',
    icon: 'PR',
    iconClass: 'module-icon products-icon',
  },
  {
    id: 'customers',
    label: 'Clientes',
    path: '/clientes',
    title: 'Clientes',
    description: 'Accede al módulo para administrar clientes.',
    action: 'Ir a clientes',
    icon: 'CL',
    iconClass: 'module-icon customers-icon',
  },
  {
    id: 'accounting',
    label: 'Contabilidad',
    path: '/contabilidad',
    title: 'Contabilidad',
    description: 'Cuentas por cobrar, cuentas por pagar, bancos y reportes.',
    action: 'Ir a Contabilidad',
    icon: 'CO',
    iconClass: 'module-icon accounting-icon',
  },

  {
    id: 'users',
    label: 'Usuarios',
    path: '/usuarios',
    title: 'Administración de usuarios',
    description: 'Crea cuentas, asigna roles y consulta la bitácora administrativa.',
    action: 'Administrar usuarios',
    icon: 'US',
    iconClass: 'module-icon users-icon',
  },
  {
    id: 'companies',
    label: 'Empresas',
    path: '/empresas',
    title: 'Empresas',
    description: 'Administra las entidades fiscales y organizaciones del sistema.',
    action: 'Administrar empresas',
    icon: 'EM',
    iconClass: 'module-icon companies-icon',
  },


];

export function getVisibleNavigationItems(
  roles: readonly string[]
): NavigationItem[] {

  const normalizedRoles = roles.map((role) => {
    const normalizedRole = role.trim().toUpperCase();

    return normalizedRole.startsWith('ROLE_')
      ? normalizedRole.slice('ROLE_'.length)
      : normalizedRole;
  });

  return navigationItems.filter((item) => {

    if (item.id === 'home') {
      return true;
    }

    const allowedRoles = moduleRoles[item.id];

    return normalizedRoles.some((role) =>
      allowedRoles.includes(role)
    );
  });
}

export function canAccessNavigationItem(
  itemId: NavigationItemId,
  roles: readonly string[],
): boolean {
  return getVisibleNavigationItems(roles)
    .some((item) => item.id === itemId);
}

export function isNavigationItemId(
  value: unknown
): value is NavigationItemId {
  return navigationItems.some(
    (item) => item.id === value
  );
}

