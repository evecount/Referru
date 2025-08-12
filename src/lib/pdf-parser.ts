
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

/**
 * Creates a PDF document proxy from a source URL.
 * @param source A URL string (must be a local blob URL).
 * @returns A promise that resolves to a PDFDocumentProxy object.
 */
async function getPdfDocument(source: string): Promise<PDFDocumentProxy> {
    const loadingTask = pdfjs.getDocument({ 
        url: source,
         // The following options are recommended for robustness
        CMapReaderFactory: null, 
        StandardFontDataFactory: null 
    });
    return loadingTask.promise;
}


/**
 * Gets the total number of pages in a PDF.
 * @param url - A blob URL string pointing to a PDF.
 * @returns A promise that resolves to the number of pages.
 */
export async function getPageCount(url: string): Promise<number> {
    let pdf: PDFDocumentProxy | null = null;
    try {
        pdf = await getPdfDocument(url);
        return pdf.numPages;
    } finally {
        if (pdf) {
            await pdf.destroy();
        }
    }
}


/**
 * Extracts text content from a specified range of pages in a PDF file.
 * @param url - A blob URL string pointing to a PDF.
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

/**
 * Renders a single page of a PDF to a canvas and returns it as a Data URI.
 * @param url A blob URL for the PDF.
 * @param pageNumber The 1-based page number to render.
 * @returns A promise that resolves to a data URI (e.g., 'data:image/png;base64,...').
 */
export async function renderPageAsImage(url: string, pageNumber: number): Promise<string> {
    let pdf: PDFDocumentProxy | null = null;
    try {
        pdf = await getPdfDocument(url);
        const page = await pdf.getPage(pageNumber);

        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Could not get canvas context');

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
            canvasContext: context,
            viewport: viewport
        };
        
        await page.render(renderContext).promise;
        page.cleanup();
        
        return canvas.toDataURL('image/jpeg');

    } finally {
        if (pdf) {
            await pdf.destroy();
        }
    }
}
