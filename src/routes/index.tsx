import { createFileRoute } from '@tanstack/react-router';
import { Workspace } from '@/components/nadtask/workspace';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Tablero Operativo | NadTask AI' }, { name: 'description', content: 'Organiza tus tareas y prioridades en el tablero operativo de NadTask AI.' }, { property: 'og:title', content: 'Tablero Operativo | NadTask AI' }, { property: 'og:description', content: 'Tu trabajo en orden con NadTask AI de NadTech.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: () => <Workspace />,
});
