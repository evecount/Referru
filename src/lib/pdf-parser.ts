
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

/**
 * Loads a PDF document from a given source.
 * @param source - A File object or a URL string pointing to a PDF.
 * @returns A promise that resolves to the PDFDocumentProxy object.
 */
export async function loadPdfDocument(source: File | string): Promise<PDFDocumentProxy> {
  let pdfDataSource: { data: Uint8Array } | string;

  if (typeof source === 'string') {
    // For URLs, fetch the data and convert to Uint8Array
    const response = await fetch(source);
    if (!response.ok) {
        throw new Error(`Failed to fetch PDF: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    pdfDataSource = { data: new Uint8Array(arrayBuffer) };
  } else {
    // It's a File object, convert to Uint8Array
    const arrayBuffer = await source.arrayBuffer();
    pdfDataSource = { data: new Uint8Array(arrayBuffer) };
  }
  
  const getDocumentTask = pdfjs.getDocument(pdfDataSource);
  return getDocumentTask.promise;
}


/**
 * Extracts all text content from a single page of a PDF document.
 * @param pdfDoc - The PDFDocumentProxy object.
 * @param pageNumber - The 1-based index of the page to extract text from.
 * @returns A promise that resolves to the text content of the page.
 */
export async function extractTextFromPage(pdfDoc: PDFDocumentProxy, pageNumber: number): Promise<string> {
    const page = await pdfDoc.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map(item => (item as TextItem).str).join(' ');
    // Page cleanup is handled by pdf.js internally now, no need to call it.
    return pageText;
}
