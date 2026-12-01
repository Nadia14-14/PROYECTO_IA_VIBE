import { createFileRoute } from '@tanstack/react-router';
import { Workspace } from '@/components/nadtask/workspace';
export const Route = createFileRoute('/_authenticated/historial')({
 head: () => ({ meta: [{ title: 'Historial | NadTask AI' }, { name: 'description', content: 'Consulta tus tareas completadas y avances recientes.' }, { property: 'og:title', content: 'Historial | NadTask AI' }, { property: 'og:description', content: 'Consulta tus tareas completadas y avances recientes.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: () => <Workspace view="history" />,
});
