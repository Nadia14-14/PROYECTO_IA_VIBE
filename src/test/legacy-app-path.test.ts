import { describe, expect, it } from 'vitest';
import { legacyAppDestination } from '@/lib/legacy-app-path';

describe('Direcciones anteriores de la aplicación', () => {
  it('conserva el acceso al tablero desde la dirección anterior', () => {
    expect(legacyAppDestination('dashboard')).toBe('/dashboard');
  });
  it.each(['historial', 'perfil', 'prioridades', 'proyectos', 'auth', 'reset-password'])('conserva la pantalla %s', page => {
    expect(legacyAppDestination(page)).toBe(`/${page}`);
  });
  it('normaliza la barra final', () => {
    expect(legacyAppDestination('dashboard/')).toBe('/dashboard');
  });
  it.each([undefined, '', 'otra-pagina', '_serverFn/unknown', 'https://example.com'])('devuelve las direcciones desconocidas al inicio: %s', path => {
    expect(legacyAppDestination(path)).toBe('/');
  });
});