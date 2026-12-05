import { useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Paperclip, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createTaskFromDraft, type TaskDraft } from '@/lib/task-draft';
import { analyzeTasks } from '@/lib/task-analyzer';
import { attachmentTypes, validateAttachment } from '@/lib/attachments';
import { supabase } from '@/integrations/supabase/client';
import type { Attachment, Status, Task } from '@/lib/tasks';
import { StatusSelector } from './task-controls';

export function TaskCreate({ id, status, onClose, onCreate }: {
  id: number; status: Status; onClose: () => void; onCreate: (task: Task) => void;
}) {
  const [draft, setDraft] = useState<TaskDraft>({ title: '', description: '', assignee: '', project: '', category: '',
    priority: 'Auto', status, minutes: '', startDate: '', dueDate: '', tags: '', subtasks: [] });
  const [more, setMore] = useState(false);
  const [step, setStep] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  function field<K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) { setDraft(current => ({ ...current, [key]: value })); }
  const inferred = analyzeTasks(draft.title, id, '2026-01-01T12:00:00Z')[0];
  function addStep() {
    if (!step.trim()) return;
    field('subtasks', [...draft.subtasks, { id: crypto.randomUUID(), title: step.trim(), done: false }]); setStep('');
  }
  function selectFiles(selected: FileList | null) {
    if (!selected) return;
    try {
      const next = [...files, ...Array.from(selected)];
      if (next.length > 20) throw new Error('Máximo 20 archivos por tarea.');
      next.forEach(validateAttachment); setFiles(next); setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo seleccionar el archivo.'); }
    if (fileInput.current) fileInput.current.value = '';
  }
  async function submit(event: FormEvent) {
    event.preventDefault(); if (busy) return;
    setError('');
    let task: Task;
    try { task = createTaskFromDraft(draft, id, new Date().toISOString()); }
    catch (e) { setError(e instanceof Error && 'issues' in e ? 'Revisa las fechas, etiquetas y el tiempo estimado.' : e instanceof Error ? e.message : 'Revisa los datos.'); return; }
    setBusy(true);
    const attachments: Attachment[] = [];
    try {
      if (files.length) {
        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) throw new Error('Inicia sesión para adjuntar archivos.');
        for (const file of files) {
          validateAttachment(file);
          const fileId = crypto.randomUUID(); const path = `${data.user.id}/${id}/${fileId}`;
          const { error } = await supabase.storage.from('task-attachments').upload(path, file, { contentType: file.type });
          if (error) throw new Error('No se pudieron subir los archivos. Inténtalo de nuevo.');
          attachments.push({ id: fileId, path, name: file.name, size: file.size, mime: file.type });
        }
      }
      onCreate({ ...task, attachments }); onClose();
    } catch (e) {
      if (attachments.length) await supabase.storage.from('task-attachments').remove(attachments.map(a => a.path));
      setError(e instanceof Error ? e.message : 'No se pudo crear la tarea.');
    } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}><DialogContent className="task-dialog" onEscapeKeyDown={event => { if (busy) event.preventDefault(); }} onPointerDownOutside={event => { if (busy) event.preventDefault(); }}><DialogHeader><DialogTitle>Nueva tarea</DialogTitle><DialogDescription>Datos de la tarea</DialogDescription></DialogHeader>
    <form onSubmit={submit} className="grid gap-5"><fieldset disabled={busy} className="grid min-w-0 gap-5">
      <label className="form-label">Título de la tarea<input autoFocus required maxLength={500} className="form-input" value={draft.title} onChange={e => field('title', e.target.value)} placeholder="¿Qué quieres lograr?" /></label>
      <label className="form-label">Descripción detallada<textarea rows={3} maxLength={10000} className="form-input" value={draft.description} onChange={e => field('description', e.target.value)} /></label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="form-label">Materia<input maxLength={120} className="form-input" value={draft.category} placeholder={inferred?.category ?? 'Sin materia'} onChange={e => field('category', e.target.value)} /></label><label className="form-label">Proyecto<input maxLength={120} className="form-input" value={draft.project} onChange={e => field('project', e.target.value)} /></label></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><div className="form-label"><span id="create-priority">Prioridad</span><Select value={draft.priority} onValueChange={value => { if (value === 'Auto' || value === 'Alta' || value === 'Media' || value === 'Baja') field('priority', value); }}><SelectTrigger aria-labelledby="create-priority"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Auto">Automática</SelectItem>{['Alta', 'Media', 'Baja'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select></div><div className="form-label"><span>Estado</span><StatusSelector status={draft.status} label="Estado inicial de la tarea" onChange={value => field('status', value)} /></div></div>
      <label className="form-label">Fecha de vencimiento<input type="date" min={draft.startDate || undefined} className="form-input" value={draft.dueDate} onChange={e => field('dueDate', e.target.value)} /></label>
      <Button type="button" variant="ghost" className="justify-between border-y" aria-expanded={more} aria-controls="create-more" onClick={() => setMore(!more)}>Más opciones<ChevronDown className={more ? 'rotate-180' : ''} /></Button>
      {more && <div id="create-more" className="grid min-w-0 gap-5">
        <label className="form-label">Responsable<input maxLength={120} className="form-input" value={draft.assignee} onChange={e => field('assignee', e.target.value)} /></label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="form-label">Fecha de inicio<input type="date" max={draft.dueDate || undefined} className="form-input" value={draft.startDate} onChange={e => field('startDate', e.target.value)} /></label><label className="form-label">Tiempo estimado (min)<input type="number" min={1} max={1440} step={1} className="form-input" placeholder={String(inferred?.minutes ?? 45)} value={draft.minutes} onChange={e => field('minutes', e.target.value === '' ? '' : Number(e.target.value))} /></label></div>
        <label className="form-label">Etiquetas (separadas por coma)<input maxLength={1000} className="form-input" value={draft.tags} onChange={e => field('tags', e.target.value)} /></label>
        <div className="flex flex-wrap gap-5"><label className="flex items-center gap-2 text-xs"><Checkbox checked={draft.urgent ?? inferred?.urgent ?? false} onCheckedChange={v => field('urgent', v === true)} />Urgente</label><label className="flex items-center gap-2 text-xs"><Checkbox checked={draft.important ?? inferred?.important ?? false} onCheckedChange={v => field('important', v === true)} />Importante</label></div>
        <section className="grid gap-3"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-semibold">Subtareas y checklist</h3><Button type="button" variant="outline" size="sm" disabled={!draft.title.trim()} onClick={() => { const suggestion = analyzeTasks(draft.title, id, new Date().toISOString())[0]; if (suggestion) field('subtasks', [...draft.subtasks, ...suggestion.subtasks.map(s => ({ ...s, id: crypto.randomUUID() }))]); }}><Sparkles />Sugerir pasos</Button></div>
          {draft.subtasks.map((s, index) => <div className="subtask-row" key={s.id}><Checkbox aria-label={`Completar subtarea ${index + 1}`} checked={s.done} onCheckedChange={value => field('subtasks', draft.subtasks.map(t => t.id === s.id ? { ...t, done: value === true } : t))} /><input aria-label={`Subtarea ${index + 1}`} required maxLength={500} className="min-w-0 flex-1 bg-transparent text-xs" value={s.title} onChange={e => field('subtasks', draft.subtasks.map(t => t.id === s.id ? { ...t, title: e.target.value } : t))} /><Button type="button" variant="ghost" size="icon" title="Eliminar subtarea" aria-label={`Eliminar subtarea ${index + 1}`} onClick={() => field('subtasks', draft.subtasks.filter(t => t.id !== s.id))}><Trash2 /></Button></div>)}
          <div className="flex gap-2"><input aria-label="Nueva subtarea" maxLength={500} className="form-input" value={step} placeholder="Añadir un paso…" onChange={e => setStep(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addStep(); } }} /><Button type="button" variant="outline" size="icon" className="shrink-0" title="Añadir subtarea" aria-label="Añadir subtarea" disabled={!step.trim()} onClick={addStep}><Plus /></Button></div>
        </section>
        <section className="grid gap-3"><div className="flex items-center justify-between gap-2"><h3 className="text-xs font-semibold">Archivos adjuntos · opcional</h3><Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}><Paperclip />Adjuntar</Button></div><input ref={fileInput} type="file" multiple hidden accept={attachmentTypes.join(',')} aria-label="Adjuntar archivos a la nueva tarea" onChange={e => selectFiles(e.target.files)} />{files.map((file, index) => <div className="attachment-row" key={`${file.name}-${index}`}><Paperclip size={14} /><span className="min-w-0 flex-1 break-all text-xs">{file.name}</span><Button type="button" variant="ghost" size="icon" title="Quitar archivo" aria-label={`Quitar archivo ${file.name}`} onClick={() => setFiles(current => current.filter((_, n) => n !== index))}><Trash2 /></Button></div>)}</section>
      </div>}
    </fieldset>{error && <p role="alert" className="text-xs text-destructive">{error}</p>}<div className="flex flex-wrap justify-end gap-3 border-t pt-4"><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancelar</Button><Button type="submit" disabled={busy || !draft.title.trim()}><Plus />{busy ? 'Creando tarea…' : 'Crear tarea'}</Button></div></form>
  </DialogContent></Dialog>;
}