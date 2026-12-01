import { createFileRoute } from '@tanstack/react-router';
import { Workspace } from '@/components/nadtask/workspace';
export const Route = createFileRoute('/_authenticated/proyectos')({
 head: () => ({ meta: [{ title: 'Mis Proyectos | NadTask AI' }, { name: 'description', content: 'Una visión clara de los proyectos y tareas de tu espacio de trabajo.' }, { property: 'og:title', content: 'Mis Proyectos | NadTask AI' }, { property: 'og:description', content: 'Una visión clara de los proyectos y tareas de tu espacio de trabajo.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: () => <Workspace view="projects" />,
});
