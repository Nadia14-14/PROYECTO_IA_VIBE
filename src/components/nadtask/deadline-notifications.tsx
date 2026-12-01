import { useEffect, useState } from 'react';
import { Bell, CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { deadlineState, dueLabel, localToday } from '@/lib/deadlines';
import type { Task } from '@/lib/tasks';
import { useTasks } from './task-provider';
export function DeadlineNotifications({ onOpen }: { onOpen: (task: Task) => void }) {
  const { tasks } = useTasks(); const [today, setToday] = useState(''); const [open, setOpen] = useState(false);
  useEffect(() => { setToday(localToday()); const timer = window.setInterval(() => setToday(localToday()), 60000); return () => window.clearInterval(timer); }, []);
  const reminders = tasks.filter(t => today && deadlineState(t, today)).sort((a,b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));
  return <><Button variant="ghost" size="icon" className="relative text-muted-foreground" aria-label={`Notificaciones: ${reminders.length} entregas`} title="Notificaciones" onClick={() => setOpen(true)}><Bell />{reminders.length > 0 && <span className="notification-count">{reminders.length}</span>}</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="task-dialog"><DialogHeader><DialogTitle>Próximas entregas</DialogTitle><DialogDescription>Vencimientos de los próximos 3 días y tareas atrasadas.</DialogDescription></DialogHeader><div className="grid gap-2">{reminders.map(task => <Button key={task.id} variant="ghost" className="h-auto justify-start whitespace-normal border-b py-4 text-left" onClick={() => { setOpen(false); onOpen(task); }}><CalendarClock className={deadlineState(task,today) === 'overdue' ? 'text-coral' : 'text-amber'} /><span className="min-w-0"><span className="block break-words">{task.title}</span><span className="mt-1 block text-xs text-muted-foreground">{deadlineState(task,today) === 'overdue' ? 'Vencida' : 'Próxima entrega'} · {dueLabel(task)}</span></span></Button>)}{reminders.length === 0 && <p className="py-5 text-sm text-muted-foreground">No tienes entregas próximas ni vencidas.</p>}</div></DialogContent></Dialog></>;
}