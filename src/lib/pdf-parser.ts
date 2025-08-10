'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem, getDocument } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

/**
 * Creates a PDF document proxy from a URL.
 * @param url A URL to a PDF file. This can be a public URL, a data URL, or a blob URL.
 * @returns A promise that resolves to a PDFDocumentProxy object.
 */
async function getPdfDocument(source: string | { url: string }): Promise<PDFDocumentProxy> {
    const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
    
    // Defensive check for the source type. After being stringified for localStorage,
    // it might come back as an object { url: "..." }
    let pdfUrl = '';
    if (typeof source === 'string') {
        pdfUrl = source;
    } else if (source && typeof source.url === 'string') {
        pdfUrl = source.url;
    } else {
        throw new Error('Unsupported PDF source type');
    }

    const finalUrl = pdfUrl.startsWith('http') ? proxyUrl + pdfUrl : pdfUrl;

    const loadingTask = pdfjs.getDocument({ 
        url: finalUrl, 
        CMapReaderFactory: null, 
        StandardFontDataFactory: null 
    });
    return loadingTask.promise;
}


/**
 * Gets the total number of pages in a PDF.
 * @param url - A URL string pointing to a PDF.
 * @returns A promise that resolves to the number of pages.
 */
export async function getPageCount(url: string): Promise<number> {
    const pdf = await getPdfDocument(url);
    const pageCount = pdf.numPages;
    if (pdf) {
        pdf.destroy();
    }
    return pageCount;
}


/**
 * Extracts text content from a specified range of pages in a PDF file.
 * @param url - A URL string pointing to a PDF.
 * @param startPage - The page number to start extracting from (inclusive, 1-based).
 * @param endPage - The page number to stop extracting at (inclusive, 1-based).
 * @returns A promise that resolves to the text content of the specified pages.
 */
export async function extractTextFromPages(url: string, startPage: number, endPage: number): Promise<string> {
    
    const pdf = await getPdfDocument(url);
    
    if (startPage < 1 || endPage > pdf.numPages || startPage > endPage) {
        if (pdf) {
            pdf.destroy();
        }
        throw new Error('Invalid page range.');
    }

    const pagePromises: Promise<string>[] = [];
    for (let i = startPage; i <= endPage; i++) {
      pagePromises.push(
        pdf.getPage(i).then(async (page) => {
          try {
            const textContent = await page.getTextContent();
            return textContent.items.map(item => (item as TextItem).str).join(' ');
          } finally {
            page.cleanup();
          }
        }).catch(pageError => {
           console.error(`Error processing page ${i}:`, pageError);
           return ''; // Return empty string for pages that fail
        })
      );
    }
  
    const pageTexts = await Promise.all(pagePromises);
    
    if (pdf) {
        pdf.destroy();
    }
    
    return pageTexts.join('\n\n');
}
