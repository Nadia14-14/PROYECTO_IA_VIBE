import { createFileRoute } from '@tanstack/react-router';
import { Workspace } from '@/components/nadtask/workspace';
export const Route = createFileRoute('/_authenticated/prioridades')({
 head: () => ({ meta: [{ title: 'Matriz de Prioridades | NadTask AI' }, { name: 'description', content: 'Enfoca tus tareas según su urgencia e importancia.' }, { property: 'og:title', content: 'Matriz de Prioridades | NadTask AI' }, { property: 'og:description', content: 'Enfoca tus tareas según su urgencia e importancia.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: () => <Workspace view="priorities" />,
});
