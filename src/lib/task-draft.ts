import { z } from 'zod';
import { dateSchema } from './deadlines';
import { analyzeTasks } from './task-analyzer';
import { moveTask, type Task } from './tasks';

const optionalDate = z.union([z.literal(''), dateSchema]);
export const taskDraftSchema = z.object({
  title: z.string().trim().min(1, 'Escribe el título de la tarea.').max(500),
  description: z.string().max(10000), assignee: z.string().trim().max(120),
  project: z.string().trim().max(120), category: z.string().trim().max(120),
  priority: z.enum(['Auto', 'Alta', 'Media', 'Baja']),
  status: z.enum(['pending', 'active', 'review', 'done']),
  minutes: z.union([z.literal(''), z.coerce.number().int().min(1).max(1440)]),
  startDate: optionalDate, dueDate: optionalDate,
  tags: z.string().max(1000).refine(value => {
    const tags = value.split(',').map(t => t.trim()).filter(Boolean);
    return tags.length <= 30 && tags.every(tag => tag.length <= 60);
  }, 'Usa hasta 30 etiquetas de 60 caracteres como máximo.'),
  urgent: z.boolean().optional(), important: z.boolean().optional(),
  subtasks: z.array(z.object({ id: z.string(), title: z.string().trim().min(1).max(500), done: z.boolean() })),
}).refine(draft => !draft.startDate || !draft.dueDate || draft.startDate <= draft.dueDate, {
  message: 'La fecha de inicio no puede ser posterior al vencimiento.', path: ['startDate'],
});
export type TaskDraft = z.output<typeof taskDraftSchema>;

export function createTaskFromDraft(input: unknown, id: number, now: string): Task {
  const draft = taskDraftSchema.parse(input);
  const base = analyzeTasks(draft.title, id, now)[0];
  if (!base) throw new Error('Escribe el título de la tarea.');
  const subtasks = draft.subtasks.length ? draft.subtasks : base.subtasks;
  const completed = subtasks.filter(s => s.done).length;
  const task: Task = {
    ...base, title: draft.title, description: draft.description,
    assignee: draft.assignee, project: draft.project, category: draft.category || base.category,
    priority: draft.priority === 'Auto' ? base.priority : draft.priority,
    minutes: draft.minutes === '' ? base.minutes : draft.minutes,
    tags: draft.tags ? draft.tags.split(',').map(t => t.trim()).filter(Boolean) : base.tags ?? [],
    startDate: draft.startDate || null, dueDate: draft.dueDate || null,
    due: draft.dueDate ? base.due : 'Sin fecha',
    urgent: draft.urgent ?? base.urgent, important: draft.important ?? base.important,
    subtasks, completed, total: subtasks.length,
    status: completed === subtasks.length ? 'done' : 'pending',
    completedAt: completed === subtasks.length ? now : null,
  };
  return draft.status === 'done' || task.status !== 'done' ? moveTask(task, draft.status, now) : task;
}