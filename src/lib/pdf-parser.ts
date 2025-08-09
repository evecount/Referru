'use client';
import * as pdfjs from 'pdfjs-dist';

// Load worker from a CDN
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

export async function extractTextFromPDF(source: File | string): Promise<string> {
  const getDocumentTask = pdfjs.getDocument(
    typeof source === 'string' ? { url: source, CMapReaderFactory: null } : await source.arrayBuffer()
  );

  const pdf = await getDocumentTask.promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
    fullText += pageText + '\n\n';
  }

  return fullText;
}
