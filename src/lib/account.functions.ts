import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { deserializeTasks } from './task-storage';
import { profileSchema } from './account-validation';
export const readWorkspace = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('task_workspaces').select('document').eq('user_id', context.userId).maybeSingle();
  if (error) throw new Error('No se pudieron recuperar tus tareas.');
  return data ? deserializeTasks(JSON.stringify(data.document)) : [];
});
export const saveWorkspace = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: string) => {
  const raw = z.string().max(2000000).parse(input); const tasks = deserializeTasks(raw); if (tasks.length > 2000) throw new Error('Límite de tareas alcanzado.'); return tasks;
}).handler(async ({ data, context }) => {
  if (data.some(t => (t.attachments ?? []).some(a => !a.path.startsWith(`${context.userId}/`)))) throw new Error('Archivo ajeno al espacio de trabajo.');
  const { error } = await context.supabase.from('task_workspaces').upsert({ user_id: context.userId, document: JSON.parse(JSON.stringify({ version: 1, tasks: data })), updated_at: new Date().toISOString() });
  if (error) throw new Error('No se pudieron guardar tus tareas.'); return true;
});
export const readProfile = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('profiles').select('display_name, avatar_data').eq('id', context.userId).single();
  if (error) throw new Error('No se pudo cargar tu perfil.'); return data;
});
export const saveProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: z.input<typeof profileSchema>) => profileSchema.parse(input)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from('profiles').update(data).eq('id', context.userId); if (error) throw new Error('No se pudo guardar tu perfil.'); return data;
});