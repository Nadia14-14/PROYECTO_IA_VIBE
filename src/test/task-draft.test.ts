import { describe, expect, it } from 'vitest';
import { createTaskFromDraft, type TaskDraft } from '@/lib/task-draft';
import { deserializeTasks, serializeTasks } from '@/lib/task-storage';

const now = '2026-12-05T01:11:00.000Z';
const draft: TaskDraft = { title: 'Entrega de matemáticas', description: '', assignee: '', project: '', category: '',
  priority: 'Auto', status: 'pending', minutes: '', startDate: '', dueDate: '', tags: '', subtasks: [] };

describe('Creación completa de tareas', () => {
  it('permite crear con solo el título y estima los datos restantes', () => {
    const task = createTaskFromDraft(draft, 200, now);
    expect(task.title).toBe('Entrega de matemáticas');
    expect(task.subtasks.length).toBeGreaterThan(0);
    expect(task.minutes).toBeGreaterThan(0);
    expect(task.dueDate).toBeNull();
    expect(task.startDate).toBeNull();
  });
  it('rechaza un título vacío', () => {
    expect(() => createTaskFromDraft({ ...draft, title: '   ' }, 200, now)).toThrow();
  });
  it('conserva datos detallados, fechas, etiquetas y checklist tras guardar', () => {
    const task = createTaskFromDraft({ ...draft, description: 'Resolver ejercicios 1 a 5', assignee: 'Nadia', project: 'Proyecto final',
      category: 'Álgebra', minutes: 75, startDate: '2026-12-05', dueDate: '2026-12-10', tags: 'examen, equipo',
      priority: 'Alta', status: 'review', urgent: false, important: true,
      subtasks: [{ id: 'a', title: 'Leer instrucciones', done: true }, { id: 'b', title: 'Resolver ejercicios', done: false }],
    }, 200, now);
    const restored = deserializeTasks(serializeTasks([task]))[0];
    expect(restored).toMatchObject({ description: 'Resolver ejercicios 1 a 5', assignee: 'Nadia', project: 'Proyecto final',
      category: 'Álgebra', minutes: 75, startDate: '2026-12-05', dueDate: '2026-12-10', tags: ['examen', 'equipo'],
      priority: 'Alta', status: 'review', urgent: false, important: true, completed: 1, total: 2 });
  });
  it('mantiene urgencia e importancia independientes de la prioridad', () => {
    expect(createTaskFromDraft({ ...draft, priority: 'Alta', urgent: false, important: false }, 200, now))
      .toMatchObject({ priority: 'Alta', urgent: false, important: false });
  });
  it('completar al crear marca todas las subtareas', () => {
    const task = createTaskFromDraft({ ...draft, status: 'done' }, 200, now);
    expect(task.completed).toBe(task.total);
    expect(task.subtasks.every(s => s.done)).toBe(true);
    expect(task.completedAt).toBe(now);
  });
  it('completar todo el checklist al crear completa la tarea', () => {
    expect(createTaskFromDraft({ ...draft, subtasks: [{ id: 'a', title: 'Entregar', done: true }] }, 200, now))
      .toMatchObject({ status: 'done', completed: 1, total: 1 });
  });
  it('rechaza inicio posterior al vencimiento', () => {
    expect(() => createTaskFromDraft({ ...draft, startDate: '2026-12-10', dueDate: '2026-12-05' }, 200, now)).toThrow();
  });
  it('rechaza fechas inexistentes', () => {
    expect(() => createTaskFromDraft({ ...draft, dueDate: '2026-02-30' }, 200, now)).toThrow();
  });
  it('respeta una descripción vacía sin sustituirla por el título', () => {
    expect(createTaskFromDraft(draft, 200, now).description).toBe('');
  });
});