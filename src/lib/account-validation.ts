import { z } from 'zod';
export const emailSchema = z.string().trim().email('Introduce un correo válido.').max(255);
export const passwordSchema = z.string().min(8, 'Usa al menos 8 caracteres.').max(128).regex(/[A-Z]/, 'Incluye una mayúscula.').regex(/[a-z]/, 'Incluye una minúscula.').regex(/[0-9]/, 'Incluye un número.');
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, 'Introduce tu contraseña.').max(128) });
export const signupSchema = loginSchema.extend({ name: z.string().trim().min(2, 'Introduce tu nombre.').max(100), password: passwordSchema, confirm: z.string() }).refine(v => v.password === v.confirm, { path: ['confirm'], message: 'Las contraseñas no coinciden.' });
export const profileSchema = z.object({ display_name: z.string().trim().min(2).max(100), avatar_data: z.string().max(2800000).refine(v => v === '' || /^data:image\/(?:png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/|webp;base64,UklGR)[A-Za-z0-9+/=]+$/.test(v), 'Foto no válida.') });