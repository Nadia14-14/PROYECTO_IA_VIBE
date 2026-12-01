import { useState } from 'react';
import { Save, Trash2, CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { isPriority, type Task } from '@/lib/tasks';
import { useTasks } from './task-provider';
import { StatusSelector } from './task-controls';
import { dateSchema } from '@/lib/deadlines';
export function TaskDetail({ task, onClose }: { task: Task; onClose: () => void }) {
  const { change, move, toggle } = useTasks();
  const [title, setTitle] = useState(task.title); const [priority, setPriority] = useState(task.priority);
  const [urgent, setUrgent] = useState(task.urgent); const [important, setImportant] = useState(task.important);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dueDate, setDueDate] = useState(task.dueDate ?? '');
  return <><Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="task-dialog"><DialogHeader><DialogTitle>Detalle de tarea</DialogTitle><DialogDescription>{task.category} · {task.minutes} min estimados</DialogDescription></DialogHeader><form className="grid gap-5" onSubmit={event => { event.preventDefault(); if (!title.trim() || (dueDate && !dateSchema.safeParse(dueDate).success)) return; change(tasks => tasks.map(t => t.id === task.id ? { ...t, title: title.trim(), priority, urgent, important, dueDate: dueDate || null } : t)); onClose(); }}>
    <label className="form-label">Título<input className="form-input" value={title} required maxLength={500} onChange={e => setTitle(e.target.value)} /></label>
    <label className="form-label">Fecha de vencimiento<input type="date" className="form-input" value={dueDate} onChange={e => setDueDate(e.target.value)} /></label>
    <p className="text-xs leading-relaxed text-muted-foreground">{task.description}</p>
    <div className="grid grid-cols-2 gap-3"><div className="form-label"><span id="priority-label">Prioridad</span><Select value={priority} onValueChange={value => { if (isPriority(value)) setPriority(value); }}><SelectTrigger aria-labelledby="priority-label"><SelectValue /></SelectTrigger><SelectContent>{['Alta','Media','Baja'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select></div><div className="form-label"><span>Estado</span><StatusSelector status={task.status} label="Estado de la tarea" onChange={status => move(task.id, status)} /></div></div>
    <div className="flex flex-wrap gap-5"><label className="flex cursor-pointer items-center gap-2 text-xs"><Checkbox checked={urgent} onCheckedChange={value => setUrgent(value === true)} />Urgente</label><label className="flex cursor-pointer items-center gap-2 text-xs"><Checkbox checked={important} onCheckedChange={value => setImportant(value === true)} />Importante</label></div>
    <section><div className="mb-3 flex items-center justify-between"><h3 className="text-xs font-semibold">Subtareas</h3><span className="text-xs text-muted-foreground">{task.completed}/{task.total}</span></div><div className="progress-track mb-3"><progress value={task.completed} max={task.total} aria-label="Progreso de subtareas" /></div><div className="grid gap-2">{task.subtasks.map(subtask => <label className="subtask-row" key={subtask.id}><Checkbox checked={subtask.done} onCheckedChange={() => toggle(task.id, subtask.id)} aria-label={subtask.title} /><span className={subtask.done ? 'text-muted-foreground line-through' : ''}>{subtask.title}</span></label>)}</div>{task.status === 'done' && <p className="mt-3 flex items-center gap-2 text-xs text-success"><CircleCheck size={14} />Tarea completada</p>}</section>
    <div className="flex items-center justify-between gap-3 border-t pt-4"><Button type="button" variant="ghost" className="text-destructive" onClick={() => setConfirmDelete(true)}><Trash2 />Eliminar</Button><Button type="submit" disabled={!title.trim()}><Save />Guardar cambios</Button></div>
  </form></DialogContent></Dialog><AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}><AlertDialogContent className="task-dialog"><AlertDialogHeader><AlertDialogTitle>¿Eliminar esta tarea?</AlertDialogTitle><AlertDialogDescription>Se eliminarán «{task.title}» y sus subtareas. Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => { change(tasks => tasks.filter(t => t.id !== task.id)); onClose(); }}>Eliminar tarea</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>;
}
