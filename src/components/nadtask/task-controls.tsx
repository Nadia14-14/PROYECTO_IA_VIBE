import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isStatus, type Status } from '@/lib/tasks';
export const columns: { status: Status; label: string; tone: string }[] = [
  { status: 'pending', label: 'Pendientes', tone: 'tone-amber' },
  { status: 'active', label: 'En Progreso', tone: 'tone-primary' },
  { status: 'review', label: 'En revisión', tone: 'tone-cyan' },
  { status: 'done', label: 'Completadas', tone: 'tone-success' },
];
export function StatusSelector({ status, label, onChange, compact = false }: { status: Status; label: string; onChange: (status: Status) => void; compact?: boolean }) {
  return <Select value={status} onValueChange={value => { if (isStatus(value)) onChange(value); }}><SelectTrigger aria-label={label} className={compact ? 'status-select' : ''}><SelectValue /></SelectTrigger><SelectContent>{columns.map(c => <SelectItem key={c.status} value={c.status}>{c.label}</SelectItem>)}</SelectContent></Select>;
}
