const legacyPages = ['dashboard', 'historial', 'perfil', 'prioridades', 'proyectos', 'auth', 'reset-password'] as const;

export function legacyAppDestination(path: string | undefined) {
  const page = legacyPages.find(page => page === path?.replace(/\/$/, ''));
  return page ? `/${page}` as const : '/';
}