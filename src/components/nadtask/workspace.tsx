import { useEffect, useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { LayoutDashboard, Grid2X2, FolderOpen, History, Sparkles, Plus, Search, Bell, ChevronRight, PanelLeftClose, Menu, Zap, Clock3, CircleCheck, ListTodo, LoaderCircle, MoreHorizontal, CalendarDays, CheckCheck, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { filterTasks, productivity, quadrant, moveTask, isPriority, type Task, type Priority, type Status } from '@/lib/tasks';
import { analyzeTasks, newTask } from '@/lib/task-analyzer';
import { useTasks } from './task-provider';
import { TaskCard } from './task-card';
import { Kanban } from './kanban';
import { TaskDetail } from './task-detail';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const navigation = [{ to: '/dashboard' as const, label: 'Tablero Kanban', icon: LayoutDashboard, view: 'kanban' }, { to: '/prioridades' as const, label: 'Matriz de Prioridades', icon: Grid2X2, view: 'priorities' }, { to: '/proyectos' as const, label: 'Mis Proyectos', icon: FolderOpen, view: 'projects' }, { to: '/historial' as const, label: 'Historial', icon: History, view: 'history' }];
import { AccountAvatar, useAccount } from './account-provider';
import { DeadlineNotifications } from './deadline-notifications';
import { dateSchema } from '@/lib/deadlines';
export function Workspace({ view = 'kanban' }: { view?: 'kanban' | 'priorities' | 'projects' | 'history' }) {
  const account = useAccount(); const [dateLabel, setDateLabel] = useState('');
  const [dueDate, setDueDate] = useState('');
  useEffect(() => { setDateLabel(new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })); }, []);
  const [collapsed, setCollapsed] = useState(false); const [mobileOpen, setMobileOpen] = useState(false);
  const { tasks, ready, storageError, change } = useTasks(); const [search, setSearch] = useState(''); const [priority, setPriority] = useState('Todas');
  const [notes, setNotes] = useState(''); const [notice, setNotice] = useState(''); const [dialog, setDialog] = useState(false); const [selectedId, setSelectedId] = useState<number | null>(null);
  const [title, setTitle] = useState(''); const [newPriority, setNewPriority] = useState<Priority | 'Auto'>('Auto'); const [newStatus, setNewStatus] = useState<Status>('pending');
  const titles = { kanban: 'Tablero Operativo', priorities: 'Matriz de Prioridades', projects: 'Mis Proyectos', history: 'Historial de Tareas' };
  const filtered = filterTasks(tasks, priority, search);
  const selectedTask = tasks.find(t => t.id === selectedId);
  const percent = productivity(tasks);
  const doneCount = tasks.filter(t => t.status === 'done').length;
  const onOpen = (task: Task) => setSelectedId(task.id);
  const nextId = () => Math.max(Date.now(), ...tasks.map(t => t.id + 1));
  function openNew(status: Status = 'pending') { setNewStatus(status); setTitle(''); setNewPriority('Auto'); setDueDate(''); setDialog(true); }
  function addTask(event: FormEvent) {
    event.preventDefault(); if (!title.trim() || !ready || (dueDate && !dateSchema.safeParse(dueDate).success)) return;
    const now = new Date().toISOString();
    const task = newPriority === 'Auto' ? analyzeTasks(title, nextId(), now)[0] : newTask(title, nextId(), now, newPriority, newStatus);
    if (!task) return;
    const created = moveTask({ ...task, title: title.trim(), dueDate: dueDate || null }, newStatus, now);
    change(current => [...current, created]); setDialog(false);
    setNotice('Tarea creada y clasificada.');
  }
  function organize() {
    if (!notes.trim() || !ready) return;
    const created = analyzeTasks(notes, nextId(), new Date().toISOString());
    if (!created.length) { setNotice('Escribe al menos un pendiente.'); return; }
    change(current => [...current, ...created]); setNotes(''); setSearch(''); setPriority('Todas');
    setNotice(`${created.length} ${created.length === 1 ? 'tarea organizada' : 'tareas organizadas'} con subtareas y prioridades sugeridas.`);
  }
  return <div className={`workspace ${collapsed ? 'collapsed' : ''}`}>
    {mobileOpen && <div className="mobile-shade" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <Link to="/dashboard" className="brand" aria-label="NadTask AI, inicio"><div className="brand-mark"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 18V6l7 12V6M16 8l2 2 4-5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" /></svg></div><div className="brand-copy"><div className="brand-name">NadTask <span>AI</span></div><div className="brand-by">BY NADTECH</div></div></Link>
      <div className="nav-label">ESPACIO DE TRABAJO</div><nav className="nav-list">{navigation.map(item => <Button asChild variant="ghost" key={item.view} className="h-auto justify-start p-0"><Link to={item.to} className={`nav-link ${view === item.view ? 'active' : ''}`} title={item.label} onClick={() => setMobileOpen(false)}><item.icon size={18} /><span className="nav-text">{item.label}</span></Link></Button>)}</nav>
      <Button variant="ghost" size="icon" className="mobile-toggle absolute right-2 top-2" onClick={() => setMobileOpen(false)} aria-label="Cerrar menú"><X /></Button>
      <div className="sidebar-bottom"><div className="productivity"><div className="mb-3 flex items-center gap-2 text-[11px]"><Zap size={14} className="text-cyan" />Productividad del tablero</div><div className="mb-3 flex items-end justify-between"><strong className="text-2xl font-semibold">{percent}<span className="text-sm">%</span></strong><span className="flex items-center text-[10px] text-success">{doneCount}/{tasks.length} completadas</span></div><div className="progress-track"><progress value={percent} max={100} aria-label={`Productividad del tablero: ${percent}%`} /></div><p className="mt-3 text-[9px] text-muted-foreground">¡Vas por buen camino!</p></div><Link to="/perfil" className="user-block"><AccountAvatar /><div className="min-w-0"><p className="truncate text-[11px] font-medium">{account.name}</p><p className="mt-1 text-[9px] text-muted-foreground">Espacio personal</p></div><span className="ml-auto text-muted-foreground"><ShieldCheck size={15} /></span></Link></div>
    </aside>
    <div className="main-shell"><header className="topbar"><div className="flex items-center gap-3"><Button variant="ghost" size="icon" className="desktop-toggle text-muted-foreground" title={collapsed ? 'Expandir menú' : 'Contraer menú'} aria-label="Alternar menú" onClick={() => setCollapsed(!collapsed)}><PanelLeftClose /></Button><Button variant="ghost" size="icon" className="mobile-toggle text-muted-foreground" aria-label="Abrir menú" onClick={() => setMobileOpen(true)}><Menu /></Button><span className="breadcrumb-label flex items-center gap-2 text-xs text-muted-foreground">Mi espacio <ChevronRight size={12} /><span className="text-foreground">{navigation.find(item => item.view === view)?.label}</span></span></div><div className="topbar-right"><span className="top-date flex items-center gap-2 text-[11px] text-muted-foreground"><CalendarDays size={14} />{dateLabel}</span><DeadlineNotifications onOpen={onOpen} /><Button asChild variant="ghost" size="icon" aria-label="Ver mi perfil"><Link to="/perfil"><AccountAvatar /></Link></Button></div></header>
      <main className="content"><div className="page-heading"><div><p className="text-xs text-muted-foreground">Hola, {account.name.split(' ')[0]} <span aria-hidden="true">✦</span></p><h1>{titles[view]}</h1><p className="text-xs text-muted-foreground">Menos ruido. Más enfoque. Tu trabajo, en orden.</p></div><Button className="primary-action" disabled={!ready} onClick={() => openNew()}><Plus size={16} />Nueva Tarea con IA<Sparkles size={14} /></Button></div>
      <section className="metrics" aria-label="Resumen de tareas">{[{ label: 'Tareas totales', value: tasks.length, icon: ListTodo, tone: 'tone-primary' }, { label: 'Pendientes', value: tasks.filter(t => t.status === 'pending').length, icon: Clock3, tone: 'tone-amber' }, { label: 'En progreso', value: tasks.filter(t => t.status === 'active').length, icon: LoaderCircle, tone: 'tone-cyan' }, { label: 'Completadas', value: tasks.filter(t => t.status === 'done').length, icon: CircleCheck, tone: 'tone-success' }].map(metric => <div className="metric" key={metric.label}><span className={`metric-icon ${metric.tone}`}><metric.icon size={20} /></span><div><p className="metric-number">{metric.value.toString().padStart(2, '0')}</p><p className="metric-label">{metric.label}</p></div></div>)}</section>
      {view === 'kanban' && <section className="ai-panel"><h2 className="ai-heading"><Sparkles size={18} className="text-cyan" />Dale espacio a tus ideas<span className="ai-tag">ANÁLISIS LOCAL</span></h2><div className="ai-input-row"><textarea maxLength={10000} className="ai-textarea" aria-label="Pendientes para organizar" placeholder="Escribe tus pendientes o pega notas de una reunión y la IA los organizará por prioridad..." value={notes} onChange={e => setNotes(e.target.value)} /><Button className="primary-action shrink-0" disabled={!ready || !notes.trim()} onClick={organize}><Sparkles size={15} />Organizar con IA</Button></div><p className="ai-note"><ShieldCheck size={11} />Sin conexión externa · Tus tareas se guardan en tu cuenta privada.</p></section>}
      {storageError && <p role="alert" className="storage-warning">{storageError}</p>}
      {notice && <div role="status" className="mb-5 flex items-center justify-between gap-3 rounded-md border border-cyan/25 bg-card px-4 py-3 text-xs text-cyan">{notice}<Button size="icon" variant="ghost" aria-label="Cerrar aviso" onClick={() => setNotice('')}><X /></Button></div>}
      <div className="board-tools"><label className="search"><Search size={15} /><input aria-label="Buscar tareas" placeholder="Buscar tareas..." value={search} onChange={e => setSearch(e.target.value)} /><span className="text-[9px] opacity-50">⌕</span></label><div className="flex items-center gap-3"><span className="filter-label flex items-center gap-1.5 text-[10px] text-muted-foreground"><SlidersHorizontal size={13} />Prioridad</span><div className="filters">{['Todas', 'Alta', 'Media', 'Baja'].map(p => <Button variant="ghost" className={`filter-button ${priority === p ? 'selected' : ''}`} key={p} aria-pressed={priority === p} onClick={() => setPriority(p)}>{p !== 'Todas' && <span className={`priority-${p} size-1.5 rounded-full bg-current text-[var(--tone)]`} />}{p}</Button>)}</div></div></div>
      {view === 'kanban' && <Kanban tasks={filtered} onOpen={onOpen} onNew={openNew} />}
      {view === 'priorities' && <section className="matrix">{[
        { id: 'do', title: 'Hacer Ahora', subtitle: 'Urgente e importante', tone: 'priority-Alta' },
        { id: 'plan', title: 'Planificar', subtitle: 'Importante, no urgente', tone: 'tone-amber' },
        { id: 'delegate', title: 'Delegar', subtitle: 'Urgente, no importante', tone: 'tone-primary' },
        { id: 'postpone', title: 'Eliminar / Posponer', subtitle: 'Ni urgente ni importante', tone: 'tone-cyan' },
      ].map(group => { const groupTasks = filtered.filter(t => t.status !== 'done' && quadrant(t) === group.id); return <section className={`matrix-section ${group.tone}`} key={group.id} data-quadrant={group.id}><div className="flex items-center justify-between"><h2 className="mb-1 text-sm font-semibold">{group.title}</h2><span className="count">{groupTasks.length}</span></div><p className="mb-4 text-xs text-muted-foreground">{group.subtitle}</p><div className="task-list">{groupTasks.map(t => <TaskCard task={t} key={t.id} onOpen={onOpen} />)}</div>{groupTasks.length === 0 && <p className="empty-column">Sin tareas en este cuadrante</p>}</section>; })}</section>}
      {view === 'projects' && <section className="project-grid">{Array.from(new Set(tasks.map(t => t.category))).map(category => { const projectTasks = filtered.filter(t => t.category === category); return <article key={category} className="task-card"><FolderOpen size={26} className="mb-5 text-cyan" /><h2 className="text-sm font-semibold">{category}</h2><p className="my-3 text-xs text-muted-foreground">{projectTasks.length} tareas · {projectTasks.filter(t => t.status === 'done').length} completadas</p><div className="task-list">{projectTasks.map(t => <Button variant="ghost" className="h-auto justify-start whitespace-normal border-t py-3 text-left text-xs" key={t.id} onClick={() => onOpen(t)}><CircleCheck className="text-muted-foreground" />{t.title}</Button>)}</div></article>; })}</section>}
      {view === 'history' && <section className="task-list max-w-3xl">{filtered.filter(t => t.status === 'done').sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '')).map(task => <TaskCard key={task.id} task={task} onOpen={onOpen} />)}{filtered.filter(t => t.status === 'done').length === 0 && <p className="py-8 text-center text-muted-foreground">No hay tareas completadas con estos filtros.</p>}</section>}
      <footer className="footer"><span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-success" />{!ready ? 'Recuperando tareas…' : storageError ? 'Cambios sin guardar' : 'Guardado en tu cuenta'}</span><span>NadTask AI <span className="mx-2">·</span> Hecho para enfocar tu potencial.</span></footer></main>
    </div>
    <Dialog open={dialog} onOpenChange={setDialog}><DialogContent className="task-dialog"><DialogHeader><DialogTitle>Nueva tarea</DialogTitle><DialogDescription>Define tu próximo pendiente.</DialogDescription></DialogHeader><form onSubmit={addTask} className="grid gap-5"><label className="form-label">Título de la tarea<input required maxLength={500} className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="¿Qué quieres lograr?" /></label><label className="form-label">Fecha de vencimiento<input type="date" className="form-input" value={dueDate} onChange={e => setDueDate(e.target.value)} /></label><div className="form-label"><span id="new-priority-label">Prioridad</span><Select value={newPriority} onValueChange={value => { if (value === 'Auto' || isPriority(value)) setNewPriority(value); }}><SelectTrigger aria-labelledby="new-priority-label"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Auto">Automática</SelectItem>{['Alta','Media','Baja'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select></div><Button type="submit" disabled={!ready || !title.trim()}><Plus />Crear tarea</Button></form></DialogContent></Dialog>
    {selectedTask && <TaskDetail key={selectedTask.id} task={selectedTask} onClose={() => setSelectedId(null)} />}

  </div>;
}
