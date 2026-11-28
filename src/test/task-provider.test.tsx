import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TaskProvider, useTasks } from '@/components/nadtask/task-provider';
import { STORAGE_KEY, deserializeTasks, serializeTasks } from '@/lib/task-storage';
import { initialTasks } from '@/lib/tasks';
beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe('Persistencia del espacio de trabajo', () => {
  it('recupera los cambios de título y prioridad después de remontar', () => {
    const first = renderHook(() => useTasks(), { wrapper: TaskProvider });
    act(() => first.result.current.change(tasks => tasks.map(t => t.id === 1 ? { ...t, title: 'Título editado', priority: 'Baja' } : t)));
    first.unmount();
    const second = renderHook(() => useTasks(), { wrapper: TaskProvider });
    expect(second.result.current.tasks.find(t => t.id === 1)?.title).toBe('Título editado');
    expect(second.result.current.tasks.find(t => t.id === 1)?.priority).toBe('Baja');
  });
  it('guarda movimientos y subtareas sin perder el progreso', () => {
    const hook = renderHook(() => useTasks(), { wrapper: TaskProvider });
    act(() => hook.result.current.move(1, 'done'));
    const saved = localStorage.getItem(STORAGE_KEY); if (!saved) throw new Error('Missing persisted data');
    expect(deserializeTasks(saved).find(t => t.id === 1)?.completed).toBe(4);
    hook.unmount();
    const next = renderHook(() => useTasks(), { wrapper: TaskProvider });
    expect(next.result.current.tasks.find(t => t.id === 1)?.status).toBe('done');
  });
  it('no restaura ejemplos cuando se eliminaron todas las tareas', () => {
    localStorage.setItem(STORAGE_KEY, serializeTasks([]));
    const hook = renderHook(() => useTasks(), { wrapper: TaskProvider });
    expect(hook.result.current.tasks).toEqual([]);
  });
  it('la eliminación sobrevive a la recarga', () => {
    const hook = renderHook(() => useTasks(), { wrapper: TaskProvider });
    act(() => hook.result.current.change(tasks => tasks.filter(t => t.id !== 1)));
    hook.unmount();
    const next = renderHook(() => useTasks(), { wrapper: TaskProvider });
    expect(next.result.current.tasks.map(t => t.id)).toEqual([2,3,4,5,6,7]);
  });
  it('mantiene datos dañados intactos durante la carga inicial', () => {
    localStorage.setItem(STORAGE_KEY, 'invalid');
    const hook = renderHook(() => useTasks(), { wrapper: TaskProvider });
    expect(localStorage.getItem(STORAGE_KEY)).toBe('invalid');
    expect(hook.result.current.storageError).not.toBe('');
  });
  it('notifica almacenamiento bloqueado y conserva los cambios en sesión', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Blocked'); });
    const hook = renderHook(() => useTasks(), { wrapper: TaskProvider });
    act(() => hook.result.current.change(() => []));
    expect(hook.result.current.tasks).toEqual([]);
    expect(hook.result.current.storageError).not.toBe('');
  });
  it('no reemplaza un guardado previo con datos de ejemplo', () => {
    localStorage.setItem(STORAGE_KEY, serializeTasks(initialTasks.filter(t => t.id === 2)));
    const hook = renderHook(() => useTasks(), { wrapper: TaskProvider });
    expect(hook.result.current.tasks.map(t => t.id)).toEqual([2]);
  });
});
