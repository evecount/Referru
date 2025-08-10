
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

/**
 * Extracts all text content from a given PDF file.
 * @param source - A URL string pointing to a PDF.
 * @returns A promise that resolves to the full text content of the PDF.
 */
export async function extractTextFromPDF(source: string): Promise<string> {
    const response = await fetch(source);
    if (!response.ok) {
        throw new Error(`Failed to fetch PDF from ${source}: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const pdfData = new Uint8Array(arrayBuffer);

    const getDocumentTask = pdfjs.getDocument({ data: pdfData });

    const pdf: PDFDocumentProxy = await getDocumentTask.promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        try {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => (item as TextItem).str).join(' ');
            fullText += pageText + '\n\n';
            // pdf.js team recommends not calling cleanup() on pages.
        } catch (pageError) {
            console.error(`Error processing page ${i}:`, pageError);
            // Continue processing other pages even if one fails
        }
    }
    
    // Destroy the PDF document to free up memory
    pdf.destroy();

    return fullText;
}
