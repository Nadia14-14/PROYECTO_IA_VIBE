import { useEffect, useState, type FormEvent } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, Eye, EyeOff, Mail, ShieldCheck } from 'lucide-react';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { lovable } from '@/integrations/lovable/index';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useIdentity } from '@/components/nadtask/identity-provider';
import { loginSchema, signupSchema, emailSchema } from '@/lib/account-validation';
import { publicAppUrl } from '@/lib/app-url';
export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [{ title: 'Acceso y registro | NadTask AI' }, { name: 'description', content: 'Accede a tu cuenta o regístrate con un correo verificado.' }, { property: 'og:title', content: 'Acceso | NadTask AI' }, { property: 'og:description', content: 'Tu espacio personal de tareas y entregas.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: AuthPage,
});
function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({}); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false); const [visible, setVisible] = useState(false);
  const { user } = useIdentity(); const navigate = useNavigate();
  useEffect(() => { if (user) void navigate({ to: '/dashboard', replace: true }); }, [user, navigate]);
  function switchMode(next: typeof mode) { setMode(next); setErrors({}); setMessage(''); setPassword(''); setConfirm(''); }
  async function submit(event: FormEvent) {
    event.preventDefault(); setErrors({}); setMessage('');
    const result = mode === 'signup' ? signupSchema.safeParse({ name, email, password, confirm }) : mode === 'forgot' ? emailSchema.safeParse(email) : loginSchema.safeParse({ email, password });
    if (!result.success) { const next: Record<string,string> = {}; for (const issue of result.error.issues) { const field = String(issue.path[0] ?? 'email'); if (!next[field]) next[field] = issue.message; } setErrors(next); return; }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: publicAppUrl('/auth'), data: { display_name: name.trim() } } });
        if (error) throw error;
        setMessage('Revisa tu correo y confirma tu cuenta antes de iniciar sesión. Si ya estás registrada, utiliza Iniciar sesión.'); setPassword(''); setConfirm('');
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: publicAppUrl('/reset-password') }); if (error) throw error;
        setMessage('Si existe una cuenta con ese correo, recibirás un enlace para cambiar tu contraseña.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); if (error) throw error;
        await navigate({ to: '/dashboard', replace: true });
      }
    } catch (error) {
      const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
      setErrors({ form: code === 'email_not_confirmed' ? 'Confirma tu correo antes de entrar.' : code === 'invalid_credentials' ? 'El correo o la contraseña no son correctos.' : code === 'over_email_send_rate_limit' ? 'Se han solicitado demasiados correos. Espera unos minutos.' : 'No se pudo completar la solicitud. Revisa tu conexión e inténtalo de nuevo.' });
    } finally { setBusy(false); }
  }
  async function social(provider: 'google' | 'lovable') {
    setBusy(true); setErrors({});
    try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: publicAppUrl('/auth') }); if (result.error) setErrors({ form: 'No se pudo iniciar sesión. Inténtalo de nuevo.' }); else if (!result.redirected) await navigate({ to: '/dashboard', replace: true }); }
    catch { setErrors({ form: 'No se pudo conectar con el servicio de acceso.' }); }
    finally { setBusy(false); }
  }
  return <main className="entry-page"><header className="entry-header"><Link to="/" className="brand-name">NadTask <span>AI</span></Link><span className="text-xs text-muted-foreground">BY NADTECH</span></header><section className="auth-content"><p className="entry-eyebrow"><ShieldCheck size={16} />TU ESPACIO PERSONAL</p><h1>{mode === 'signup' ? 'Crea tu cuenta' : mode === 'forgot' ? 'Recupera tu acceso' : 'Bienvenida de nuevo'}</h1><p className="mb-7 text-sm text-muted-foreground">{mode === 'signup' ? 'Empieza con tu nombre y un correo real.' : mode === 'forgot' ? 'Te enviaremos un enlace seguro.' : 'Tus tareas y próximas entregas te esperan.'}</p>
    {mode !== 'forgot' && <div className="mb-6 grid grid-cols-2 border-b"><Button variant="ghost" aria-pressed={mode === 'login'} className={mode === 'login' ? 'auth-tab-active' : ''} onClick={() => switchMode('login')}>Iniciar sesión</Button><Button variant="ghost" aria-pressed={mode === 'signup'} className={mode === 'signup' ? 'auth-tab-active' : ''} onClick={() => switchMode('signup')}>Registrarme</Button></div>}
    <form noValidate className="grid gap-4" onSubmit={submit}>
      {mode === 'signup' && <label className="form-label">Nombre completo<input className="form-input" autoComplete="name" maxLength={100} value={name} onChange={e => setName(e.target.value)} aria-invalid={Boolean(errors['name'])} />{errors['name'] && <span role="alert" className="text-coral">{errors['name']}</span>}</label>}
      <label className="form-label">Correo electrónico<input className="form-input" type="email" autoComplete="email" maxLength={255} value={email} onChange={e => setEmail(e.target.value)} aria-invalid={Boolean(errors['email'])} placeholder="tu@correo.com" />{errors['email'] && <span role="alert" className="text-coral">{errors['email']}</span>}</label>
      {mode !== 'forgot' && <><label className="form-label">Contraseña<div className="relative"><input className="form-input pr-12" type={visible ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} aria-invalid={Boolean(errors['password'])} /><Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVisible(!visible)}>{visible ? <EyeOff /> : <Eye />}</Button></div>{errors['password'] && <span role="alert" className="text-coral">{errors['password']}</span>}{mode === 'signup' && <span className="text-xs">8 caracteres mínimo, mayúscula, minúscula y número.</span>}</label>{mode === 'signup' && <label className="form-label">Confirmar contraseña<input className="form-input" type="password" autoComplete="new-password" maxLength={128} value={confirm} onChange={e => setConfirm(e.target.value)} />{errors['confirm'] && <span role="alert" className="text-coral">{errors['confirm']}</span>}</label>}</>}
      {errors['form'] && <p role="alert" className="text-sm text-coral">{errors['form']}</p>}{message && <p role="status" className="text-sm leading-relaxed text-success"><Mail className="mb-2" />{message}</p>}
      <Button disabled={busy} type="submit" className="h-12">{busy ? 'Un momento…' : mode === 'signup' ? 'Crear cuenta' : mode === 'forgot' ? 'Enviar enlace' : 'Entrar a mi tablero'}<ArrowRight /></Button>
    </form>
    {mode === 'login' && <Button className="mt-2 w-full text-xs" variant="ghost" onClick={() => switchMode('forgot')}>¿Olvidaste tu contraseña?</Button>}
    {mode === 'forgot' ? <Button variant="ghost" className="mt-4 w-full" onClick={() => switchMode('login')}>Volver a iniciar sesión</Button> : <><div className="auth-divider">o continúa con</div><div className="grid gap-3"><Button className="google-signin h-11" variant="outline" disabled={busy} onClick={() => social('google')}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continuar con Google</Button><Button variant="outline" className="h-11" disabled={busy} onClick={() => social('lovable')}><LovableMark />Continuar con Lovable</Button></div></>}
    </section><footer className="entry-footer">NadTask AI · NadTech</footer></main>;
}