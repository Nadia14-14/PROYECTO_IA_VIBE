import { createFileRoute } from '@tanstack/react-router';
import { Link } from '@tanstack/react-router';
import { ArrowRight, CalendarCheck, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIdentity } from '@/components/nadtask/identity-provider';
import { SignOut } from '@/components/nadtask/sign-out';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Bienvenida | NadTask AI' }, { name: 'description', content: 'Accede a NadTask AI y organiza tus tareas y próximas entregas.' }, { property: 'og:title', content: 'Bienvenida | NadTask AI' }, { property: 'og:description', content: 'Tu trabajo en orden con NadTech.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Welcome,
});
function Welcome() { const { user, loading } = useIdentity(); return <main className="entry-page welcome-page"><header className="entry-header"><span className="brand-name">NadTask <span>AI</span></span><span className="text-xs text-muted-foreground">BY NADTECH</span></header><section className="welcome-content"><div className="welcome-symbol"><CalendarCheck size={64} strokeWidth={1.2} /></div><p className="entry-eyebrow">TU TIEMPO. TUS PRIORIDADES.</p><h1>NadTask <span className="text-cyan">AI</span></h1><p className="welcome-description">Cada pendiente tiene su momento.<br />Dale orden a tu día.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Button asChild className="h-12 px-7" disabled={loading}><Link to={user ? '/dashboard' : '/auth'}>{user ? 'Abrir mi tablero' : 'Comenzar'}<ArrowRight /></Link></Button>{user && <SignOut />}</div><p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck size={14} />Un espacio privado para ti.</p></section><footer className="entry-footer">Gestor Inteligente de Tareas y Prioridades · NadTech</footer></main>; }
