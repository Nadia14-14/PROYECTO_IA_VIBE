import { MAX_ATTACHMENT_SIZE } from './attachments';

// Imported only after a user chooses a document. Never evaluated by SSR.
export async function readClassDocument(file: File, progress: (text: string) => void): Promise<string> {
  if (!file.size || file.size > MAX_ATTACHMENT_SIZE) throw new Error('El archivo debe pesar como máximo 10 MB.');
  if (file.type.startsWith('image/')) {
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error('Usa una foto JPG, PNG o WebP.');
    const { createWorker } = await import('tesseract.js'); const worker = await createWorker('spa+eng', 1, { logger: m => progress(m.status === 'recognizing text' ? `Leyendo texto: ${Math.round(m.progress*100)}%` : 'Preparando lectura local…') });
    try { const { data } = await worker.recognize(file); return data.text; } finally { await worker.terminate(); }
  }
  if (file.type !== 'application/pdf') throw new Error('Selecciona una foto o un PDF.');
  const pdfjs = await import('pdfjs-dist'); const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url'); pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try { const pdf = await loadingTask.promise; if (pdf.numPages > 30) throw new Error('Divide el PDF en documentos de hasta 30 páginas.'); const texts: string[] = [];
    for (let n=1; n<=pdf.numPages; n++) { progress(`Leyendo página ${n} de ${pdf.numPages}…`); const page = await pdf.getPage(n); const text = await page.getTextContent(); let content = text.items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('');
      if (content.trim().length < 20) { const viewport = page.getViewport({ scale: 1.5 }); const canvas = document.createElement('canvas'); canvas.width = viewport.width; canvas.height = viewport.height; const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('No se pudo leer esta página.'); await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        const { createWorker } = await import('tesseract.js'); const worker = await createWorker('spa+eng'); try { content = (await worker.recognize(canvas)).data.text; } finally { await worker.terminate(); }
      } texts.push(content); page.cleanup();
    } return texts.join('\n');
  } finally { await loadingTask.destroy(); }
}