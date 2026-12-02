import type { Task, Priority, Status } from './tasks';
import { academicEstimate, detectSubject, inferDate } from './academic';
export function normalizeText(value: string) { return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
const action = '(?:estudiar|repasar|preparar|revisar|comprar|crear|hacer|enviar|actualizar|documentar|desarrollar|integrar|configurar|llamar|organizar|disenar|diseñar|resolver|corregir|agendar|pagar|limpiar|implementar|validar|investigar|leer|escribir|publicar|probar|definir|solucionar|entregar|analizar|testear)';
export function splitTasks(input: string) {
  return input.replace(/\r/g, '').replace(/^\s*(?:[-*•]|\d+[.)])\s*/gm, '').split(/\n+|;|,(?!\d)|[.!?](?:\s+|$)/)
    .flatMap(part => part.split(new RegExp(`\\s+(?:y|e|ademas de|luego)\\s+(?=${action}\\b)`, 'i')))
    .map(part => part.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean);
}
export function analyzeTasks(input: string, firstId: number, now: string): Task[] {
  return splitTasks(input).map((text, index) => {
    const normalized = normalizeText(text);
    const notUrgent = /\b(?:sin prisa|no urgente|no es urgente|no es critico)\b/.test(normalized);
    const urgent = !notUrgent && /\b(?:urgente|hoy|manana|critico|inmediato|ahora|cuanto antes)\b/.test(normalized);
    const personal = /\b(?:comprar|cafe|supermercado|personal|medico|familia|hogar|pagar|limpiar)\b/.test(normalized);
    const documentation = /\b(?:documentacion|documentar|documento|informe|presentacion|redactar|manual|notas)\b/.test(normalized);
    const development = /\b(?:api|base de datos|codigo|programar|desarrollar|frontend|backend|bug|error|servidor|disenar|diseno|web|software|integrar|implementar)\b/.test(normalized);
    const subject = detectSubject(text);
    const category = subject || (personal ? 'Personal' : documentation ? 'Documentación' : development ? 'Desarrollo' : 'Operaciones');
    const important = !/\b(?:no importante|no es importante|delegar|delegable)\b/.test(normalized) && (/\b(?:importante|esencial|proyecto|critico|cliente|entregar|prioritario)\b/.test(normalized) || !personal);
    const priority: Priority = urgent || /\b(examen|parcial)\b/.test(normalized) ? 'Alta' : important ? 'Media' : 'Baja';
    const explicit = normalized.match(/(\d+)\s*(minutos?|mins?\b|horas?\b)/);
    const estimate = category === 'Desarrollo' ? 90 : category === 'Documentación' ? 60 : category === 'Personal' ? 20 : 45;
    const minutes = explicit ? Math.max(1, Math.min(1440, Number(explicit[1]) * (explicit[2]?.startsWith('hora') ? 60 : 1))) : academicEstimate(text)?.total ?? estimate;
    const id = firstId + index;
    const title = text.charAt(0).toUpperCase() + text.slice(1);
    const steps = category === 'Personal' ? [`Preparar lo necesario para: ${title}`, `Realizar: ${title}`, 'Comprobar que todo esté resuelto'] : category === 'Documentación' ? [`Reunir información para: ${title}`, `Preparar el borrador de: ${title}`, 'Revisar el contenido y entregar la versión final'] : category === 'Desarrollo' ? [`Revisar requisitos para: ${title}`, `Implementar y probar: ${title}`, 'Validar los cambios y documentar el resultado'] : [`Definir el objetivo y los recursos de: ${title}`, `Ejecutar: ${title}`, 'Verificar el resultado y cerrar el pendiente'];
    const dueDate = inferDate(text, now.slice(0,10));
    return { id, title, description: text, category, priority, minutes, urgent, important, ...(subject ? { tags: [subject] } : {}), ...(dueDate ? { dueDate } : {}), status: 'pending', initials: 'NM', due: /\bmanana\b/.test(normalized) ? 'Mañana' : /\bhoy\b/.test(normalized) ? 'Hoy' : urgent ? 'Próximamente' : 'Sin fecha', subtasks: steps.map((step, n) => ({ id: `${id}-${n}`, title: step, done: false })), completed: 0, total: steps.length, createdAt: now, completedAt: null };
  });
}
export function newTask(text: string, id: number, now: string, priority: Priority, status: Status): Task | null {
  const task = analyzeTasks(text, id, now)[0];
  if (!task) return null;
  const subtasks = task.subtasks.map(s => ({ ...s, done: status === 'done' }));
  return { ...task, title: text.trim(), priority, urgent: priority === 'Alta', important: priority !== 'Baja', status, subtasks, completed: status === 'done' ? subtasks.length : 0, completedAt: status === 'done' ? now : null };
}
