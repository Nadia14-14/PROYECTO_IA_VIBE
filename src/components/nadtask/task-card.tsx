import { useDraggable } from '@dnd-kit/core';
import { Clock3, CircleCheck, MoreHorizontal, CalendarDays, CheckCheck, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Task } from '@/lib/tasks';
import { useTasks } from './task-provider';
import { StatusSelector } from './task-controls';
export function TaskCard({ task, onOpen, draggable = false }: { task: Task; onOpen: (task: Task) => void; draggable?: boolean }) {
  const { move } = useTasks();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id, disabled: !draggable });
  return <article ref={setNodeRef} data-task-id={task.id} className={`task-card ${task.status === 'done' ? 'done-card' : ''} ${isDragging ? 'task-dragging' : ''}`} onClick={event => { if (event.target instanceof Element && event.target.closest('button, [role="combobox"]')) return; onOpen(task); }}>
    <div className="flex items-center justify-between"><span className={`priority priority-${task.priority}`}><span className="size-1 rounded-full bg-current" />{task.priority}</span><div className="flex items-center gap-1">{draggable && <Button {...attributes} {...listeners} variant="ghost" size="icon" className="drag-handle" aria-label={`Arrastrar ${task.title}`} title="Arrastrar tarea"><GripVertical /></Button>}<Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground" aria-label={`Ver ${task.title}`} title="Ver detalles" onClick={() => onOpen(task)}><MoreHorizontal /></Button></div></div>
    <h3><Button variant="ghost" className="task-title" onClick={() => onOpen(task)}>{task.title}</Button></h3><p className="task-description">{task.description}</p>
    <div className="task-meta"><span className="category">{task.category}</span><span className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><Clock3 size={12} />{task.minutes} min</span></div>
    <div className="subtasks"><span className="flex items-center gap-1.5"><CheckCheck size={12} />Subtareas</span><span>{task.completed}/{task.total}</span></div>
    <div className="progress-track"><progress value={task.completed} max={task.total} aria-label={`Subtareas de ${task.title}`} /></div>
    <div className="task-bottom"><span className="avatar task-avatar" title={task.initials === 'NM' ? 'Nadia Montserrat' : 'Ana Cruz'}>{task.initials}</span><span className={`flex items-center gap-1.5 text-[9px] ${task.status === 'done' ? 'text-success' : task.urgent ? 'text-coral' : 'text-muted-foreground'}`}>{task.status === 'done' ? <CircleCheck size={11} /> : <CalendarDays size={11} />}{task.status === 'done' ? 'Completada' : task.due}</span></div>
    <StatusSelector compact status={task.status} label={`Mover ${task.title}`} onChange={status => move(task.id, status)} />
  </article>;
}
