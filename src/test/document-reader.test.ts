import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readClassDocument } from '@/lib/document-reader';

const mocks = vi.hoisted(() => ({ getDocument: vi.fn(), destroy: vi.fn() }));
vi.mock('pdfjs-dist', () => ({ getDocument: mocks.getDocument, GlobalWorkerOptions: {} }));
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({ default: '/pdf.worker.mjs' }));

function pdfFile() {
  const file = new File(['pdf'], 'clase.pdf', { type: 'application/pdf' });
  Object.defineProperty(file, 'arrayBuffer', { value: async () => new ArrayBuffer(3) });
  return file;
}

describe('Lectura de PDF y liberación de recursos', () => {
  beforeEach(() => { vi.resetAllMocks(); mocks.destroy.mockResolvedValue(undefined); });

  it('lee el contenido y cierra la tarea de carga de PDF', async () => {
    const cleanup = vi.fn();
    const getPage = vi.fn().mockResolvedValue({
      getTextContent: async () => ({ items: [{ str: 'Preparar el proyecto final de matemáticas', hasEOL: true }] }),
      cleanup,
    });
    mocks.getDocument.mockReturnValue({ promise: Promise.resolve({ numPages: 1, getPage }), destroy: mocks.destroy });
    expect(await readClassDocument(pdfFile(), vi.fn())).toBe('Preparar el proyecto final de matemáticas\n');
    expect(getPage).toHaveBeenCalledWith(1);
    expect(cleanup).toHaveBeenCalledOnce();
    expect(mocks.destroy).toHaveBeenCalledOnce();
  });

  it('libera los recursos cuando falla la carga', async () => {
    mocks.getDocument.mockReturnValue({ promise: Promise.reject(new Error('PDF inválido')), destroy: mocks.destroy });
    await expect(readClassDocument(pdfFile(), vi.fn())).rejects.toThrow('PDF inválido');
    expect(mocks.destroy).toHaveBeenCalledOnce();
  });

  it('libera los recursos cuando falla la lectura de una página', async () => {
    mocks.getDocument.mockReturnValue({
      promise: Promise.resolve({ numPages: 1, getPage: vi.fn().mockRejectedValue(new Error('Página dañada')) }),
      destroy: mocks.destroy,
    });
    await expect(readClassDocument(pdfFile(), vi.fn())).rejects.toThrow('Página dañada');
    expect(mocks.destroy).toHaveBeenCalledOnce();
  });
});