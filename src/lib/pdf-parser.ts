
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem, getDocument } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

/**
 * Extracts all text content from a given PDF file.
 * @param source - A File object or a URL string pointing to a PDF.
 * @returns A promise that resolves to the full text content of the PDF.
 */
export async function extractTextFromPDF(source: File | string): Promise<string> {
    
    let loadingTask: ReturnType<typeof getDocument>;

    if (typeof source === 'string') {
        // If the source is a URL string
        loadingTask = pdfjs.getDocument(source);
    } else {
        // If the source is a File object, read it as an ArrayBuffer
        const arrayBuffer = await source.arrayBuffer();
        loadingTask = pdfjs.getDocument(arrayBuffer);
    }
  
    const pdf: PDFDocumentProxy = await loadingTask.promise;
    let fullText = '';
  
    const pagePromises: Promise<string>[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      pagePromises.push(
        pdf.getPage(i).then(async (page) => {
          try {
            const textContent = await page.getTextContent();
            // Join text items with a space, as sometimes they are separate words.
            return textContent.items.map(item => (item as TextItem).str).join(' ');
          } finally {
            // According to PDF.js documentation, it's good practice to clean up pages
            // when they are no longer needed to free up memory.
            page.cleanup();
          }
        }).catch(pageError => {
           console.error(`Error processing page ${i}:`, pageError);
           return ''; // Return empty string for pages that fail
        })
      );
    }
  
    const pageTexts = await Promise.all(pagePromises);
    // Join pages with a double newline to simulate page breaks.
    fullText = pageTexts.join('\n\n');
  
    // It's important to destroy the PDF document object to release memory.
    if (pdf) {
        pdf.destroy();
    }


    return fullText;
}
