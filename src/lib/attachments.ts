export const attachmentTypes = ['application/pdf','image/jpeg','image/png','image/webp','text/plain','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation'];
export const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;
export function validateAttachment(file: { type: string; size: number }) {
  if (!attachmentTypes.includes(file.type)) throw new Error('Formato no admitido. Usa PDF, imágenes, texto o documentos de Office.');
  if (!file.size || file.size > MAX_ATTACHMENT_SIZE) throw new Error('Cada archivo debe tener contenido y pesar como máximo 10 MB.');
}