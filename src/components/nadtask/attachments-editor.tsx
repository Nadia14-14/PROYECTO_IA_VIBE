import { useRef, useState } from 'react';
import { Paperclip, Download, Trash2, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { attachmentTypes, validateAttachment } from '@/lib/attachments';
import type { Attachment } from '@/lib/tasks';

export function AttachmentsEditor({ taskId, attachments, onChange }: { taskId: number; attachments: Attachment[]; onChange: (attachments: Attachment[]) => void }) {
  const input = useRef<HTMLInputElement>(null); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function upload(file: File) {
    setBusy(true); setError('');
    try { validateAttachment(file); if (attachments.length >= 20) throw new Error('Máximo 20 archivos por tarea.');
      const { data: auth } = await supabase.auth.getUser(); if (!auth.user) throw new Error('Inicia sesión para adjuntar archivos.');
      const id = crypto.randomUUID(); const path = `${auth.user.id}/${taskId}/${id}`;
      const { error } = await supabase.storage.from('task-attachments').upload(path, file, { contentType: file.type }); if (error) throw new Error('No se pudo subir el archivo. Inténtalo de nuevo.');
      onChange([...attachments, { id, name: file.name, path, size: file.size, mime: file.type }]);
    } catch(e) { setError(e instanceof Error ? e.message : 'No se pudo adjuntar.'); } finally { setBusy(false); if (input.current) input.current.value = ''; }
  }
  async function download(attachment: Attachment) {
    setBusy(true); setError('');
    try { const { data, error } = await supabase.storage.from('task-attachments').download(attachment.path); if (error || !data) throw new Error('No se pudo descargar el archivo.');
      const url = URL.createObjectURL(data); const a = document.createElement('a'); a.href = url; a.download = attachment.name; a.click(); URL.revokeObjectURL(url);
    } catch(e) { setError(e instanceof Error ? e.message : 'No se pudo descargar.'); } finally { setBusy(false); }
  }
  async function remove(a: Attachment) { setBusy(true); const { error } = await supabase.storage.from('task-attachments').remove([a.path]); if (error) setError('No se pudo eliminar el archivo.'); else onChange(attachments.filter(f => f.id !== a.id)); setBusy(false); }
  return <section className="grid gap-2"><div className="flex items-center justify-between gap-2"><h3 className="text-xs font-semibold">Archivos adjuntos <span className="text-muted-foreground">· opcional</span></h3><Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>{busy ? <LoaderCircle className="animate-spin" /> : <Paperclip />}Adjuntar</Button></div><input ref={input} type="file" className="hidden" accept={attachmentTypes.join(',')} aria-label="Adjuntar archivo a la tarea" onChange={e => { const file = e.target.files?.[0]; if (file) void upload(file); }} /><p className="text-xs text-muted-foreground">PDF, fotos, texto y Office · hasta 10 MB por archivo · privados</p>{attachments.map(a => <div key={a.id} className="attachment-row"><Paperclip size={14}/><span className="min-w-0 flex-1 break-all text-xs">{a.name}<span className="block text-muted-foreground">{(a.size/1024).toFixed(0)} KB</span></span><Button type="button" size="icon" variant="ghost" aria-label={`Descargar ${a.name}`} title="Descargar" disabled={busy} onClick={() => void download(a)}><Download /></Button><Button type="button" size="icon" variant="ghost" aria-label={`Eliminar archivo ${a.name}`} title="Eliminar archivo" disabled={busy} onClick={() => void remove(a)}><Trash2 /></Button></div>)}{error && <p role="alert" className="text-xs text-destructive">{error}</p>}</section>;
}