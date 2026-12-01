import { z } from 'zod';
import type { Task } from './tasks';
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => { const d = new Date(`${value}T12:00:00Z`); return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value; });
export function dueLabel(task: Task) { return task.dueDate ? new Date(`${task.dueDate}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }) : task.due; }
export function deadlineState(task: Task, today: string): 'overdue' | 'soon' | null {
  if (!task.dueDate || task.status === 'done') return null;
  const days = (Date.parse(`${task.dueDate}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400000;
  return days < 0 ? 'overdue' : days <= 3 ? 'soon' : null;
}
export function localToday() { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }