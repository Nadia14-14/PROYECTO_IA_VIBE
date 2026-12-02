export type Priority = 'Alta' | 'Media' | 'Baja';
export type Status = 'pending' | 'active' | 'review' | 'done';
export type Subtask = { id: string; title: string; done: boolean };
export type Attachment = { id: string; name: string; path: string; size: number; mime: string };
export type TaskComment = { id: string; author: string; text: string; at: string };
export type TaskEvent = { id: string; kind: 'assignment' | 'status' | 'comment'; text: string; at: string; read: boolean };
export type Task = { id: number; title: string; description: string; priority: Priority; category: string; minutes: number; completed: number; total: number; status: Status; initials: string; due: string; dueDate?: string | null; urgent: boolean; important: boolean; subtasks: Subtask[]; createdAt: string; completedAt: string | null; assignee?: string; project?: string; tags?: string[]; attachments?: Attachment[]; comments?: TaskComment[]; events?: TaskEvent[]; startDate?: string | null };
const exampleTasks: Omit<Task, 'urgent' | 'important' | 'subtasks' | 'createdAt' | 'completedAt'>[] = [
  { id: 1, title: 'Integrar API de autenticación', description: 'Conectar el servicio de autenticación y validar los flujos de acceso.', priority: 'Alta', category: 'Backend', minutes: 120, completed: 1, total: 4, status: 'pending', initials: 'NM', due: 'Hoy' },
  { id: 2, title: 'Diseñar pantalla de onboarding', description: 'Crear una experiencia de bienvenida clara para los nuevos usuarios.', priority: 'Media', category: 'Diseño', minutes: 90, completed: 0, total: 3, status: 'pending', initials: 'AC', due: 'Mañana' },
  { id: 3, title: 'Actualizar documentación', description: 'Documentar los nuevos endpoints y agregar ejemplos de uso.', priority: 'Baja', category: 'Documentación', minutes: 45, completed: 0, total: 2, status: 'pending', initials: 'NM', due: '30 nov' },
  { id: 4, title: 'Desarrollar dashboard de métricas', description: 'Implementar los indicadores de rendimiento y las gráficas principales.', priority: 'Alta', category: 'Frontend', minutes: 180, completed: 3, total: 5, status: 'active', initials: 'NM', due: 'Hoy' },
  { id: 5, title: 'Revisar sistema de componentes', description: 'Unificar estilos y estados de los componentes del sistema de diseño.', priority: 'Media', category: 'Diseño', minutes: 60, completed: 2, total: 4, status: 'active', initials: 'AC', due: 'Mañana' },
  { id: 6, title: 'Configurar entorno de desarrollo', description: 'Preparar las herramientas, dependencias y variables del proyecto.', priority: 'Alta', category: 'DevOps', minutes: 45, completed: 3, total: 3, status: 'done', initials: 'NM', due: 'Completada' },
  { id: 7, title: 'Definir arquitectura del proyecto', description: 'Establecer la estructura base y los estándares de desarrollo.', priority: 'Media', category: 'Planificación', minutes: 60, completed: 4, total: 4, status: 'done', initials: 'NM', due: 'Completada' },
];
export const initialTasks: Task[] = exampleTasks.map(task => ({
  ...task,
  urgent: task.priority === 'Alta', important: task.priority !== 'Baja',
  subtasks: Array.from({ length: task.total }, (_, index) => ({ id: `${task.id}-${index}`, title: ['Definir los requisitos y el alcance', 'Preparar los recursos necesarios', 'Implementar la solución', 'Revisar y validar el resultado', 'Documentar y entregar'][index] ?? 'Validar el resultado', done: index < task.completed })),
  createdAt: '2026-11-27T12:00:00.000Z', completedAt: task.status === 'done' ? '2026-11-27T18:00:00.000Z' : null,
}));
export function filterTasks(tasks: Task[], priority: string, search: string) {
  return tasks.filter(task => (priority === 'Todas' || task.priority === priority) && `${task.title} ${task.description} ${task.category} ${task.assignee ?? ''} ${task.project ?? ''} ${(task.tags ?? []).join(' ')}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')));
}

export function isStatus(value: string): value is Status { return ['pending', 'active', 'review', 'done'].includes(value); }
export function isPriority(value: string): value is Priority { return ['Alta', 'Media', 'Baja'].includes(value); }
export function quadrant(task: Task): 'do' | 'plan' | 'delegate' | 'postpone' {
  return task.urgent ? (task.important ? 'do' : 'delegate') : (task.important ? 'plan' : 'postpone');
}
export function productivity(tasks: Task[]) {
  return tasks.length ? Math.round(tasks.filter(t => t.status === 'done').length / tasks.length * 100) : 0;
}
export function moveTask(task: Task, status: Status, now: string): Task {
  if (task.status === status) return task;
  const subtasks = status === 'done' ? task.subtasks.map(s => ({ ...s, done: true })) : task.status === 'done' ? task.subtasks.map(s => ({ ...s, done: false })) : task.subtasks;
  return { ...task, status, subtasks, completed: subtasks.filter(s => s.done).length, total: subtasks.length, completedAt: status === 'done' ? now : null };
}
export function toggleSubtask(task: Task, subtaskId: string, now: string): Task {
  const subtasks = task.subtasks.map(s => s.id === subtaskId ? { ...s, done: !s.done } : s);
  const completed = subtasks.filter(s => s.done).length;
  const status = completed === subtasks.length && subtasks.length > 0 ? 'done' : task.status === 'done' ? 'active' : task.status;
  return { ...task, subtasks, completed, total: subtasks.length, status, completedAt: status === 'done' ? task.completedAt ?? now : null };
}
