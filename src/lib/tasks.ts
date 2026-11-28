export type Priority = 'Alta' | 'Media' | 'Baja';
export type Status = 'pending' | 'active' | 'done';
export type Task = { id: number; title: string; description: string; priority: Priority; category: string; minutes: number; completed: number; total: number; status: Status; initials: string; due: string };
export const initialTasks: Task[] = [
  { id: 1, title: 'Integrar API de autenticación', description: 'Conectar el servicio de autenticación y validar los flujos de acceso.', priority: 'Alta', category: 'Backend', minutes: 120, completed: 1, total: 4, status: 'pending', initials: 'NM', due: 'Hoy' },
  { id: 2, title: 'Diseñar pantalla de onboarding', description: 'Crear una experiencia de bienvenida clara para los nuevos usuarios.', priority: 'Media', category: 'Diseño', minutes: 90, completed: 0, total: 3, status: 'pending', initials: 'AC', due: 'Mañana' },
  { id: 3, title: 'Actualizar documentación', description: 'Documentar los nuevos endpoints y agregar ejemplos de uso.', priority: 'Baja', category: 'Documentación', minutes: 45, completed: 0, total: 2, status: 'pending', initials: 'NM', due: '30 nov' },
  { id: 4, title: 'Desarrollar dashboard de métricas', description: 'Implementar los indicadores de rendimiento y las gráficas principales.', priority: 'Alta', category: 'Frontend', minutes: 180, completed: 3, total: 5, status: 'active', initials: 'NM', due: 'Hoy' },
  { id: 5, title: 'Revisar sistema de componentes', description: 'Unificar estilos y estados de los componentes del sistema de diseño.', priority: 'Media', category: 'Diseño', minutes: 60, completed: 2, total: 4, status: 'active', initials: 'AC', due: 'Mañana' },
  { id: 6, title: 'Configurar entorno de desarrollo', description: 'Preparar las herramientas, dependencias y variables del proyecto.', priority: 'Alta', category: 'DevOps', minutes: 45, completed: 3, total: 3, status: 'done', initials: 'NM', due: 'Completada' },
  { id: 7, title: 'Definir arquitectura del proyecto', description: 'Establecer la estructura base y los estándares de desarrollo.', priority: 'Media', category: 'Planificación', minutes: 60, completed: 4, total: 4, status: 'done', initials: 'NM', due: 'Completada' },
];
export function filterTasks(tasks: Task[], priority: string, search: string) {
  return tasks.filter(task => (priority === 'Todas' || task.priority === priority) && `${task.title} ${task.description} ${task.category}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')));
}
