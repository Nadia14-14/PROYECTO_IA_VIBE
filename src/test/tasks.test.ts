import { describe, expect, it } from 'vitest';
import { initialTasks, filterTasks } from '@/lib/tasks';
describe('Ejemplos del tablero', () => {
  it('incluye tres pendientes, dos en progreso y dos completadas', () => {
    expect(initialTasks.filter(t => t.status === 'pending')).toHaveLength(3);
    expect(initialTasks.filter(t => t.status === 'active')).toHaveLength(2);
    expect(initialTasks.filter(t => t.status === 'done')).toHaveLength(2);
  });
  it('filtra únicamente las tareas de prioridad alta', () => {
    expect(filterTasks(initialTasks, 'Alta', '').map(t => t.id)).toEqual([1, 4, 6]);
  });
  it('busca por título sin distinguir mayúsculas', () => {
    expect(filterTasks(initialTasks, 'Todas', 'ONBOARDING').map(t => t.id)).toEqual([2]);
  });
});
