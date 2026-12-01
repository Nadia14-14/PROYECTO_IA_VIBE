import { createFileRoute } from '@tanstack/react-router';
import { Workspace } from '@/components/nadtask/workspace';
export const Route = createFileRoute('/_authenticated/dashboard')({
  head: () => ({ meta: [{ title: 'Mi tablero | NadTask AI' }, { name: 'description', content: 'Tu espacio privado de tareas y entregas.' }, { property: 'og:title', content: 'Mi tablero | NadTask AI' }, { property: 'og:description', content: 'Organiza tus próximas entregas.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: () => <Workspace />,
});
