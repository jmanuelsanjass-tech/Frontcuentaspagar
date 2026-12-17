import { describe, expect, it } from 'vitest';
import { getVisibleNavigationItems } from './navigation';

describe('getVisibleNavigationItems', () => {
  it('shows only modules authorized for the VENTAS role', () => {
    expect(getVisibleNavigationItems(['VENTAS']).map((item) => item.id)).toEqual([
      'home',
      'sales',
      'cajas',
      'customers',
    ]);
  });

  it.each(['ADMIN', 'ROLE_ADMIN'])('shows all modules for %s', (role) => {
<<<<<<< HEAD
    expect(getVisibleNavigationItems([role])).toHaveLength(9);
=======
    expect(getVisibleNavigationItems([role])).toHaveLength(7);
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
  });

  it('only shows modules assigned to the USER role', () => {
    expect(getVisibleNavigationItems(['USER']).map((item) => item.id)).toEqual(['home']);
  });

  it('shows user administration only to ADMIN', () => {
    expect(getVisibleNavigationItems(['VENTAS']).some((item) => item.id === 'users')).toBe(false);
    expect(getVisibleNavigationItems(['ADMIN']).some((item) => item.id === 'users')).toBe(true);
  });

  it('shows caja administration only to ADMIN and VENTAS', () => {
    expect(getVisibleNavigationItems(['VENTAS']).some((item) => item.id === 'cajas')).toBe(true);
    expect(getVisibleNavigationItems(['ADMIN']).some((item) => item.id === 'cajas')).toBe(true);
    expect(getVisibleNavigationItems(['INVENTARIOS']).some((item) => item.id === 'cajas')).toBe(false);
  });

  it('matches roles without depending on letter case or surrounding spaces', () => {
    expect(getVisibleNavigationItems([' ventas ']).map((item) => item.id)).toEqual([
      'home',
      'sales',
      'cajas',
      'customers',
    ]);
  });
});
