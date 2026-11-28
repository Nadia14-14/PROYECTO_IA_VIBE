import { useState } from 'react';
import { DndContext, DragOverlay, useDroppable, useSensors, useSensor, PointerSensor, KeyboardSensor, closestCenter } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type Task, type Status, isStatus } from '@/lib/tasks';
import { useTasks } from './task-provider';
import { TaskCard } from './task-card';
import { columns } from './task-controls';
function Column({ column, tasks, onOpen, onNew }: { column: typeof columns[number]; tasks: Task[]; onOpen: (task: Task) => void; onNew: (status: Status) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.status });
  return <section ref={setNodeRef} data-column={column.status} className={`kanban-column ${column.tone} ${isOver ? 'drop-active' : ''}`}><div className="column-heading"><span className="status-dot" /><h2>{column.label}</h2><span className="count">{tasks.length}</span><Button variant="ghost" size="icon" className="ml-auto h-6 w-6 text-muted-foreground" aria-label={`Nueva tarea en ${column.label}`} title="Añadir tarea" onClick={() => onNew(column.status)}><Plus size={15} /></Button></div><div className="task-list">{tasks.map(task => <TaskCard key={task.id} task={task} onOpen={onOpen} draggable />)}</div>{tasks.length === 0 && <p className="empty-column">Sin tareas</p>}<Button variant="ghost" className="add-task" onClick={() => onNew(column.status)}><Plus size={13} />Añadir tarea</Button></section>;
}
export function Kanban({ tasks, onOpen, onNew }: { tasks: Task[]; onOpen: (task: Task) => void; onNew: (status: Status) => void }) {
  const { move } = useTasks();
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));
  const draggedTask = tasks.find(t => t.id === draggedId);
  return <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={e => setDraggedId(Number(e.active.id))} onDragCancel={() => setDraggedId(null)} onDragEnd={e => { setDraggedId(null); const status = String(e.over?.id); if (e.over && isStatus(status)) move(Number(e.active.id), status); }} accessibility={{ screenReaderInstructions: { draggable: 'Presiona espacio para levantar una tarea, usa las flechas para moverla y espacio para soltarla. Escape cancela.' }, announcements: { onDragStart: () => 'Tarea seleccionada.', onDragOver: e => e.over ? `Columna ${columns.find(c => c.status === e.over?.id)?.label ?? ''}.` : 'Fuera de las columnas.', onDragEnd: e => e.over ? 'Tarea movida.' : 'Movimiento cancelado.', onDragCancel: () => 'Movimiento cancelado.' } }}><section className="board" aria-label="Tablero Kanban">{columns.map(column => <Column key={column.status} column={column} tasks={tasks.filter(t => t.status === column.status)} onOpen={onOpen} onNew={onNew} />)}</section><DragOverlay>{draggedTask && <div className="task-card drag-preview"><span className={`priority priority-${draggedTask.priority}`}>{draggedTask.priority}</span><h3>{draggedTask.title}</h3><p className="task-description">{draggedTask.category} · {draggedTask.minutes} min</p></div>}</DragOverlay></DndContext>;
}
