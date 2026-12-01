import { describe, expect, it } from 'vitest';
import { signupSchema, loginSchema, profileSchema } from '@/lib/account-validation';
import { deadlineState, dateSchema } from '@/lib/deadlines';
import { initialTasks } from '@/lib/tasks';
import { deserializeTasks, serializeTasks } from '@/lib/task-storage';
const base = initialTasks[0];
if (!base) throw new Error('Missing fixture');
describe('Cuentas y entregas', () => {
  it('rechaza correo no válido en acceso', () => { expect(loginSchema.safeParse({ email: 'nadia', password: 'Password1' }).success).toBe(false); });
  it('exige coincidencia de contraseñas en registro', () => { expect(signupSchema.safeParse({ name: 'Nadia', email: 'nadia@example.com', password: 'Password1', confirm: 'Password2' }).success).toBe(false); });
  it('acepta nombre y correo reales con contraseña válida', () => { expect(signupSchema.safeParse({ name: 'Nadia Ortiz', email: 'nadia@example.com', password: 'Password1', confirm: 'Password1' }).success).toBe(true); });
  it('rechaza fotos que no son imágenes admitidas', () => { expect(profileSchema.safeParse({ display_name: 'Nadia', avatar_data: 'data:text/html;base64,AAAA' }).success).toBe(false); });
  it('conserva la fecha de vencimiento al guardar', () => { expect(deserializeTasks(serializeTasks([{ ...base, dueDate: '2026-12-04' }]))[0]?.dueDate).toBe('2026-12-04'); });
  it('avisa de entregas de los próximos tres días', () => { expect(deadlineState({ ...base, dueDate: '2026-12-04' }, '2026-12-01')).toBe('soon'); expect(deadlineState({ ...base, dueDate: '2026-12-05' }, '2026-12-01')).toBeNull(); });
  it('avisa de entregas atrasadas', () => { expect(deadlineState({ ...base, dueDate: '2026-11-30' }, '2026-12-01')).toBe('overdue'); });
  it('no avisa de tareas completadas', () => { expect(deadlineState({ ...base, status: 'done', dueDate: '2026-12-01' }, '2026-12-01')).toBeNull(); });
  it('rechaza fechas inexistentes', () => { expect(dateSchema.safeParse('2026-02-30').success).toBe(false); });
});