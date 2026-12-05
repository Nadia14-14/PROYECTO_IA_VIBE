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

import { analyzeTasks, splitTasks } from '@/lib/task-analyzer';
import { quadrant, productivity, moveTask, toggleSubtask } from '@/lib/tasks';
import { deserializeTasks, serializeTasks } from '@/lib/task-storage';
const now = '2026-11-28T04:20:00.000Z';
function sample(text: string) {
  const task = analyzeTasks(text, 100, now)[0];
  if (!task) throw new Error('Missing task');
  return task;
}
describe('Clasificación de pendientes', () => {
  it('divide el ejemplo en tres tareas individuales con categorías y prioridades', () => {
    const tasks = analyzeTasks('Preparar presentación del proyecto para mañana urgente, revisar la base de datos y comprar café', 100, now);
    expect(tasks.map(t => t.title)).toEqual(['Preparar presentación del proyecto para mañana urgente', 'Revisar la base de datos', 'Comprar café']);
    expect(tasks.map(t => t.priority)).toEqual(['Alta','Media','Baja']);
    expect(tasks.map(t => t.category)).toEqual(['Documentación','Desarrollo','Personal']);
    expect(tasks.map(t => t.minutes)).toEqual([60,90,20]);
  });
  it.each(['urgente','hoy','mañana','crítico'])('detecta %s como señal de urgencia', word => {
    expect(sample(`Revisar API ${word}`).urgent).toBe(true);
    expect(sample(`Revisar API ${word}`).priority).toBe('Alta');
  });
  it('genera tres subtareas accionables inicialmente sin completar', () => {
    const task = sample('Revisar la base de datos');
    expect(task.subtasks).toHaveLength(3);
    expect(task.subtasks[1]?.title).toBe('Implementar y probar: Revisar la base de datos');
    expect(task.subtasks.map(s => s.done)).toEqual([false,false,false]);
  });
  it('mantiene juntas las conjunciones que no introducen un nuevo pendiente', () => {
    expect(splitTasks('Revisar diseño y documentación y comprar café')).toEqual(['Revisar diseño y documentación','comprar café']);
  });
  it('separa listas numeradas, líneas y puntos sin crear tareas numéricas', () => {
    expect(splitTasks('1. Revisar API\n2. Documentar endpoint; Comprar café. Llamar al cliente')).toEqual(['Revisar API','Documentar endpoint','Comprar café','Llamar al cliente']);
  });
  it('respeta una estimación explícita en horas', () => { expect(sample('Revisar API en 2 horas').minutes).toBe(120); });
  it('respeta una negación de urgencia', () => { expect(sample('Revisar API no urgente').urgent).toBe(false); });
  it('respeta una negación de importancia', () => { expect(sample('Revisar API hoy no importante').important).toBe(false); });
  it('no crea tareas para una entrada vacía', () => { expect(analyzeTasks('  \n', 100, now)).toEqual([]); });
});
describe('Eisenhower y progreso', () => {
  it('Hacer Ahora recibe urgente e importante', () => { expect(quadrant(sample('Revisar API hoy'))).toBe('do'); });
  it('Planificar recibe importante no urgente', () => { expect(quadrant(sample('Revisar API'))).toBe('plan'); });
  it('Delegar recibe urgente no importante', () => { expect(quadrant(sample('Comprar café hoy'))).toBe('delegate'); });
  it('Eliminar / Posponer recibe ni urgente ni importante', () => { expect(quadrant(sample('Comprar café'))).toBe('postpone'); });
  it('actualiza progreso al marcar y desmarcar una subtarea', () => {
    const task = sample('Revisar API');
    const subtask = task.subtasks[0]; if (!subtask) throw new Error('Missing subtask');
    const checked = toggleSubtask(task, subtask.id, now);
    expect(checked.completed).toBe(1);
    expect(toggleSubtask(checked, subtask.id, now).completed).toBe(0);
  });
  it('completar todas las subtareas completa la tarea y desmarcar una la reabre', () => {
    let task = sample('Revisar API');
    for (const subtask of task.subtasks) task = toggleSubtask(task, subtask.id, now);
    expect(task.status).toBe('done'); expect(task.completedAt).toBe(now);
    const first = task.subtasks[0]; if (!first) throw new Error('Missing subtask');
    const reopened = toggleSubtask(task, first.id, now);
    expect(reopened.status).toBe('active'); expect(reopened.completed).toBe(2); expect(reopened.completedAt).toBeNull();
  });
  it('mover a completadas marca todas las subtareas', () => {
    const task = moveTask(sample('Revisar API'), 'done', now);
    expect(task.completed).toBe(3); expect(task.subtasks.every(s => s.done)).toBe(true);
  });
  it('mover entre pendientes y progreso conserva las subtareas y la fecha', () => {
    const task = sample('Revisar API mañana'); const first = task.subtasks[0]; if (!first) throw new Error('Missing subtask');
    const checked = toggleSubtask(task, first.id, now);
    const moved = moveTask(checked, 'active', now);
    expect(moved.completed).toBe(1); expect(moved.due).toBe('Mañana');
  });
  it('la productividad refleja las tareas completadas', () => {
    expect(productivity(initialTasks)).toBe(29);
    expect(productivity(initialTasks.map(t => t.id === 1 ? moveTask(t, 'done', now) : t))).toBe(43);
    expect(productivity([])).toBe(0);
  });
});
describe('Datos locales', () => {
  it('recupera títulos, estados, prioridades y subtareas guardadas', () => {
    expect(deserializeTasks(serializeTasks(initialTasks))).toEqual(initialTasks);
  });
  it('conserva una lista vacía sin restaurar ejemplos', () => { expect(deserializeTasks(serializeTasks([]))).toEqual([]); });
  it('omite campos opcionales ausentes al recuperar tareas antiguas', () => {
    const restored = deserializeTasks(serializeTasks([sample('Revisar API')]))[0];
    if (!restored) throw new Error('Missing restored task');
    for (const key of ['dueDate', 'assignee', 'project', 'tags', 'startDate', 'attachments', 'comments', 'events']) {
      expect(Object.hasOwn(restored, key)).toBe(false);
    }
  });
  it('conserva todos los campos opcionales presentes', () => {
    const task = {
      ...sample('Revisar API'), dueDate: null, startDate: '2026-12-04',
      assignee: 'Nadia', project: 'Proyecto final', tags: ['Entrega'],
      attachments: [{ id: 'file-1', name: 'base.pdf', path: 'owner/base.pdf', size: 120, mime: 'application/pdf' }],
      comments: [{ id: 'comment-1', author: 'Nadia', text: 'Revisado', at: now }],
      events: [{ id: 'event-1', kind: 'comment' as const, text: 'Nuevo comentario', at: now, read: false }],
    };
    expect(deserializeTasks(serializeTasks([task]))).toEqual([task]);
  });
  it('rechaza datos corruptos', () => { expect(() => deserializeTasks('{"version":1,"tasks":[{}]}')).toThrow(); });
});
