import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { initialTasks, type Task, type Status, moveTask, toggleSubtask } from '@/lib/tasks';
import { STORAGE_KEY, deserializeTasks, serializeTasks } from '@/lib/task-storage';
import { useServerFn } from '@tanstack/react-start';
import { saveWorkspace } from '@/lib/account.functions';
import { Button } from '@/components/ui/button';
import { recordActivity } from '@/lib/academic';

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
    const next = recordActivity(current.current, update(current.current));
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
export function CloudTaskProvider({ initial, children }: { initial: Task[]; children: ReactNode }) {
  const [tasks, setTasks] = useState(initial); const current = useRef(initial);
  const [storageError, setStorageError] = useState(''); const [saving, setSaving] = useState(false);
  const save = useServerFn(saveWorkspace); const queue = useRef(Promise.resolve());
  function change(update: (tasks: Task[]) => Task[]) {
    const next = recordActivity(current.current, update(current.current)); current.current = next; setTasks(next); setSaving(true);
    queue.current = queue.current.then(async () => { try { await save({ data: serializeTasks(next) }); setStorageError(''); } catch { setStorageError('No se guardaron los cambios. Revisa tu conexión y vuelve a intentar.'); } }).finally(() => setSaving(false));
  }
  function move(id: number, status: Status) { change(all => all.map(t => t.id === id ? moveTask(t, status, new Date().toISOString()) : t)); }
  function toggle(id: number, subtaskId: string) { change(all => all.map(t => t.id === id ? toggleSubtask(t, subtaskId, new Date().toISOString()) : t)); }
  return <TaskContext.Provider value={{ tasks, ready: true, storageError: saving ? 'Guardando cambios…' : storageError, change, move, toggle }}>{children}{storageError && <div className="fixed bottom-5 right-5 z-50 bg-card border p-4"><p role="alert">{storageError}</p><Button type="button" onClick={() => change(all => all)}>Reintentar guardado</Button></div>}</TaskContext.Provider>;
}
