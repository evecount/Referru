
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, PDFPageProxy, TextItem, RenderTask } from 'pdfjs-dist/types/src/display/api';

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
            // Caching is handled by the component, so we destroy the proxy here.
            await pdf.destroy();
        }
    }
}


/**
 * Extracts text content from a specified range of pages in a PDF document.
 */
export async function extractTextFromPages(pdf: PDFDocumentProxy, startPage: number, endPage: number): Promise<string> {
    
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
            // It's crucial to cleanup each page to release memory if you are done with it,
            // but we don't do it here because the viewer might need it.
            // page.cleanup();
        }
        }).catch(pageError => {
        console.error(`Error processing page ${i}:`, pageError);
        return ''; // Return empty string for pages that fail
        })
    );
    }

    const pageTexts = await Promise.all(pagePromises);
    return pageTexts.join('\n\n');
}

/**
 * Renders a single page of a PDF to a given canvas context.
 * This function is now synchronous and returns a RenderTask.
 * @param page A PDFPageProxy object.
 * @param canvas The canvas element to render into.
 * @returns A RenderTask that can be awaited or cancelled.
 */
export function renderPage(page: PDFPageProxy, canvas: HTMLCanvasElement): RenderTask {
    const desiredWidth = 1000;
    const viewport = page.getViewport({ scale: 1 });
    const scale = desiredWidth / viewport.width;
    const scaledViewport = page.getViewport({ scale });

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get canvas context');

    canvas.height = scaledViewport.height;
    canvas.width = scaledViewport.width;
    
    const renderContext = {
        canvasContext: context,
        viewport: scaledViewport
    };
    
    return page.render(renderContext);
}

// We expose the getPdfDocument function so components can manage the PDF proxy lifecycle.
export { getPdfDocument };
