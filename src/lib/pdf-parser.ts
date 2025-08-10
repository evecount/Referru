
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

/**
 * Extracts all text content from a given PDF file.
 * @param source - A File object or a URL string pointing to a PDF.
 * @returns A promise that resolves to the full text content of the PDF.
 */
export async function extractTextFromPDF(source: File | string): Promise<string> {
  let pdfDataSource: Uint8Array;

  if (typeof source === 'string') {
    // It's a URL, so fetch it
    const response = await fetch(source);
    if (!response.ok) {
        throw new Error(`Failed to fetch PDF: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    pdfDataSource = new Uint8Array(arrayBuffer);
  } else {
    // It's a File object
    const arrayBuffer = await source.arrayBuffer();
    pdfDataSource = new Uint8Array(arrayBuffer);
  }
  
  const getDocumentTask = pdfjs.getDocument(pdfDataSource);

  const pdf: PDFDocumentProxy = await getDocumentTask.promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    try {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => (item as TextItem).str).join(' ');
      fullText += pageText + '\n\n';
      // It's good practice to cleanup the page when you're done
      page.cleanup();
    } catch (error) {
      console.error(`Error processing page ${i}:`, error);
      // Decide if you want to skip the page or stop the whole process
    }
  }

  // It's good practice to destroy the PDF document object when you're done
  // pdf.destroy() is not a function in the version we're using.
  
  return fullText;
}
