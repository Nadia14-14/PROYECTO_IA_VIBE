import { z } from 'zod';
import type { Task } from './tasks';
import { dateSchema } from './deadlines';
export const STORAGE_KEY = 'nadtask.tasks.v1';
const taskSchema = z.object({
  id: z.number().int().nonnegative(), title: z.string().trim().min(1).max(500), description: z.string().max(10000),
  priority: z.enum(['Alta','Media','Baja']), category: z.string(), minutes: z.number().positive(),
  status: z.enum(['pending','active','done']), initials: z.string(), due: z.string(),
  urgent: z.boolean(), important: z.boolean(), dueDate: dateSchema.nullable().optional(), createdAt: z.string(), completedAt: z.string().nullable(),
  subtasks: z.array(z.object({ id: z.string(), title: z.string(), done: z.boolean() })).min(1),
});
export function serializeTasks(tasks: Task[]) { return JSON.stringify({ version: 1, tasks }); }
export function deserializeTasks(raw: string): Task[] {
  const parsed = z.object({ version: z.literal(1), tasks: z.array(taskSchema) }).parse(JSON.parse(raw));
  if (new Set(parsed.tasks.map(t => t.id)).size !== parsed.tasks.length) throw new Error('Duplicate task IDs');
  return parsed.tasks.map(task => {
    const subtasks = task.status === 'done' ? task.subtasks.map(s => ({ ...s, done: true })) : task.subtasks;
    const { dueDate, ...rest } = task;
    return { ...rest, ...(dueDate !== undefined ? { dueDate } : {}), subtasks, completed: subtasks.filter(s => s.done).length, total: subtasks.length };
  });
}
