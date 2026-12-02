import { dateSchema, deadlineState } from './deadlines';
import type { Task, TaskEvent } from './tasks';

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const subjects = ['Cálculo', 'Historia', 'Matemáticas', 'Física', 'Química', 'Biología', 'Literatura', 'Inglés', 'Programación', 'Estadística', 'Filosofía', 'Economía', 'Derecho', 'Psicología'];
export function detectSubject(text: string) { const normalized = plain(text); return subjects.find(s => normalized.includes(plain(s))) ?? ''; }
export function inferDate(text: string, today: string): string | null {
  const normalized = plain(text); const iso = text.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
  if (iso && dateSchema.safeParse(iso).success) return iso;
  const numeric = text.match(/\b(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{4}))?\b/);
  if (numeric) { const date = `${numeric[3] ?? today.slice(0,4)}-${numeric[2]?.padStart(2,'0')}-${numeric[1]?.padStart(2,'0')}`; if (dateSchema.safeParse(date).success) return date; }
  const months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const written = normalized.match(/\b(\d{1,2})\s+(?:de\s+)?([a-z]+)(?:\s+(?:de\s+)?(\d{4}))?\b/);
  if (written) { const month = months.indexOf(written[2] ?? ''); const date = `${written[3] ?? today.slice(0,4)}-${String(month+1).padStart(2,'0')}-${written[1]?.padStart(2,'0')}`; if (month >= 0 && dateSchema.safeParse(date).success) return date; }
  const d = new Date(`${today}T12:00:00Z`); let offset: number | null = null;
  if (/\bpasado manana\b/.test(normalized)) offset = 2;
  else if (/\bmanana\b/.test(normalized)) offset = 1;
  else if (/\bhoy\b/.test(normalized)) offset = 0;
  else { const days = ['domingo','lunes','martes','miercoles','jueves','viernes','sabado']; const weekday = days.findIndex(day => new RegExp(`\\b${day}\\b`).test(normalized)); if (weekday >= 0) offset = (weekday-d.getUTCDay()+7)%7; }
  if (offset === null || !Number.isFinite(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate()+offset); return d.toISOString().slice(0,10);
}
export function academicEstimate(text: string): { base: number; buffer: number; total: number } | null {
  const value = plain(text); const base = /\b(tesis|ensayo|proyecto grupal)\b/.test(value) ? 120 : /\b(ejercicios|guia|problemas)\b/.test(value) ? 60 : /\b(leer|lectura|capitulo)\b/.test(value) ? 40 : /\b(estudiar|examen|parcial|repasar)\b/.test(value) ? 50 : 0;
  return base ? { base, buffer: Math.ceil(base*.25), total: Math.ceil(base*1.25) } : null;
}
export function easyStep(task: Task): Task {
  const title = /leer|estudiar|examen/i.test(task.title) ? 'Abrir el material y leer solo el primer párrafo (5 min)' : 'Abrir el documento y escribir solo el título (5 min)';
  if (task.subtasks.some(s => s.title === title)) return task;
  const subtasks = [{ id: `${task.id}-first-five`, title, done: false }, ...task.subtasks];
  return { ...task, subtasks, total: subtasks.length, status: task.status === 'done' ? 'active' : task.status, completedAt: task.status === 'done' ? null : task.completedAt };
}
export type AdvancedFilters = { assignee: string; project: string; status: string; from: string; to: string };
export function advancedFilter(tasks: Task[], f: AdvancedFilters) {
  return tasks.filter(t => (!f.assignee || (t.assignee || 'Sin asignar') === f.assignee) && (!f.project || (t.project || t.category) === f.project) && (!f.status || t.status === f.status) && (!f.from || !!t.dueDate && t.dueDate >= f.from) && (!f.to || !!t.dueDate && t.dueDate <= f.to));
}
export function examWeeks(tasks: Task[], today: string) {
  const weeks = new Map<string, Task[]>();
  for (const t of tasks) { if (t.status === 'done' || t.priority !== 'Alta' || !t.dueDate || t.dueDate < today) continue;
    const d = new Date(`${t.dueDate}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - (d.getUTCDay()+6)%7); const key = d.toISOString().slice(0,10);
    weeks.set(key, [...(weeks.get(key) ?? []), t]);
  }
  return [...weeks.entries()].filter(([,items]) => items.length >= 3).sort(([a],[b]) => a.localeCompare(b)).map(([week, items]) => ({ week, tasks: items }));
}
export function planAhead(task: Task, today: string): Task {
  if (!task.dueDate || task.status === 'done') return task;
  const date = new Date(`${task.dueDate}T12:00:00Z`); date.setUTCDate(date.getUTCDate()-3);
  return { ...task, startDate: date.toISOString().slice(0,10) < today ? today : date.toISOString().slice(0,10), important: true, urgent: !!deadlineState(task, today) };
}
export type TeamPart = { person: string; steps: string[]; minutes: number };
export function distribute(tasks: Task[], names: string[]): TeamPart[] {
  const parts = names.map(person => ({ person, steps: [] as string[], minutes: 0 }));
  const units = tasks.flatMap(t => t.subtasks.map(s => ({ text: `${t.title}: ${s.title}`, minutes: Math.ceil(t.minutes/t.total) }))).sort((a,b) => b.minutes-a.minutes);
  for (const unit of units) { const target = [...parts].sort((a,b) => a.minutes-b.minutes)[0]; if (!target) break; target.steps.push(unit.text); target.minutes += unit.minutes; }
  return parts;
}
export function recordActivity(before: Task[], after: Task[]): Task[] {
  const labels = { pending: 'Pendientes', active: 'En progreso', review: 'En revisión', done: 'Completada' };
  return after.map(t => { const old = before.find(o => o.id === t.id); const events: TaskEvent[] = [];
    const add = (kind: TaskEvent['kind'], text: string) => events.push({ id: crypto.randomUUID(), kind, text, at: new Date().toISOString(), read: false });
    if (t.assignee && t.assignee !== old?.assignee) add('assignment', `Asignada a ${t.assignee}`);
    if (old && old.status !== t.status) add('status', `Estado: ${labels[t.status]}`);
    const fresh = (t.comments ?? []).filter(c => !(old?.comments ?? []).some(o => o.id === c.id));
    for (const c of fresh) add('comment', `${c.author}: ${c.text.slice(0,160)}`);
    return events.length ? { ...t, events: [...events, ...(t.events ?? [])].slice(0,100) } : t;
  });
}
export function studySession(minutes: number) { const focus = Math.min(25, Math.max(5, minutes)); return { focus, rest: minutes > 90 ? 10 : 5, rounds: Math.ceil(minutes/focus) }; }