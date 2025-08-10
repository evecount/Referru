
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

/**
 * Creates a PDF document proxy from a source URL.
 * It uses a CORS proxy for non-blob URLs to prevent cross-origin issues.
 * @param source A URL string (can be a public URL or a local blob URL).
 * @returns A promise that resolves to a PDFDocumentProxy object.
 */
async function getPdfDocument(source: string): Promise<PDFDocumentProxy> {
    // This is a free, public proxy. In a production environment, you should host your own.
    const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
    
    // Use the proxy only for http/https URLs. Blob URLs are local and don't need it.
    const finalUrl = source.startsWith('http') ? proxyUrl + source : source;

    const loadingTask = pdfjs.getDocument({ 
        url: finalUrl,
         // The following options are recommended for robustness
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
    let pdf: PDFDocumentProxy | null = null;
    try {
        pdf = await getPdfDocument(url);
        return pdf.numPages;
    } finally {
        // Immediately destroy the document after getting the page count
        // to free up memory. A new one will be created for text extraction.
        if (pdf) {
            await pdf.destroy();
        }
    }
}


/**
 * Extracts text content from a specified range of pages in a PDF file.
 * @param url - A URL string pointing to a PDF.
 * @param startPage - The page number to start extracting from (inclusive, 1-based).
 * @param endPage - The page number to stop extracting at (inclusive, 1-based).
 * @returns A promise that resolves to the text content of the specified pages.
 */
export async function extractTextFromPages(url: string, startPage: number, endPage: number): Promise<string> {
    
    let pdf: PDFDocumentProxy | null = null;
    try {
        pdf = await getPdfDocument(url);
        
        if (startPage < 1 || endPage > pdf.numPages || startPage > endPage) {
            throw new Error('Invalid page range.');
        }

        const pagePromises: Promise<string>[] = [];
        for (let i = startPage; i <= endPage; i++) {
        pagePromises.push(
            pdf.getPage(i).then(async (page) => {
            try {
                const textContent = await page.getTextContent();
                // We use `map` on `textContent.items` which is an array of TextItem
                return textContent.items.map(item => (item as TextItem).str).join(' ');
            } finally {
                // It's crucial to cleanup each page to release memory
                page.cleanup();
            }
            }).catch(pageError => {
            console.error(`Error processing page ${i}:`, pageError);
            return ''; // Return empty string for pages that fail
            })
        );
        }
    
        const pageTexts = await Promise.all(pagePromises);
        return pageTexts.join('\n\n');

    } finally {
        if (pdf) {
            await pdf.destroy();
        }
    }
}
