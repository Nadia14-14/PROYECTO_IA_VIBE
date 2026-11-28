import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { initialTasks, type Task, type Status, moveTask, toggleSubtask } from '@/lib/tasks';
import { STORAGE_KEY, deserializeTasks, serializeTasks } from '@/lib/task-storage';

type TaskContextValue = { tasks: Task[]; ready: boolean; storageError: string; change: (update: (tasks: Task[]) => Task[]) => void; move: (id: number, status: Status) => void; toggle: (id: number, subtaskId: string) => void };
const TaskContext = createContext<TaskContextValue | null>(null);
export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const current = useRef<Task[]>(initialTasks);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw === null ? initialTasks : deserializeTasks(raw);
      current.current = saved; setTasks(saved);
      if (raw === null) localStorage.setItem(STORAGE_KEY, serializeTasks(saved));
    } catch {
      setStorageError('No se pudieron recuperar o guardar tus tareas. Los cambios permanecerán en esta sesión hasta que el navegador permita guardarlos.');
    }
    setReady(true);
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      try { const saved = deserializeTasks(event.newValue); current.current = saved; setTasks(saved); setStorageError(''); }
      catch { setStorageError('Los datos de otra pestaña no son válidos. Tus tareas actuales siguen disponibles.'); }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  function change(update: (tasks: Task[]) => Task[]) {
    if (!ready) return;
    const next = update(current.current);
    current.current = next; setTasks(next);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) { try { deserializeTasks(raw); } catch { localStorage.setItem(`${STORAGE_KEY}.recovery`, raw); } }
      localStorage.setItem(STORAGE_KEY, serializeTasks(next)); setStorageError('');
    } catch { setStorageError('No se pudieron guardar los cambios en este navegador. No cierres esta pestaña hasta habilitar el almacenamiento.'); }
  }
  function move(id: number, status: Status) { change(all => all.map(task => task.id === id ? moveTask(task, status, new Date().toISOString()) : task)); }
  function toggle(id: number, subtaskId: string) { change(all => all.map(task => task.id === id ? toggleSubtask(task, subtaskId, new Date().toISOString()) : task)); }
  return <TaskContext.Provider value={{ tasks, ready, storageError, change, move, toggle }}>{children}</TaskContext.Provider>;
}
export function useTasks() {
  const value = useContext(TaskContext);
  if (!value) throw new Error('TaskProvider is required');
  return value;
}
