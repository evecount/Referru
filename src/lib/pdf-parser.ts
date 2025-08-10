
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

/**
 * Extracts all text content from a given PDF file URL.
 * @param source - A URL string pointing to a PDF.
 * @returns A promise that resolves to the full text content of the PDF.
 */
export async function extractTextFromPDF(source: string): Promise<string> {
    const getDocumentTask = pdfjs.getDocument(source);

    const pdf: PDFDocumentProxy = await getDocumentTask.promise;
    let fullText = '';

    const pagePromises: Promise<string>[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
        pagePromises.push(
            pdf.getPage(i).then(async (page) => {
                const textContent = await page.getTextContent();
                // We are not calling page.cleanup() here as it is often handled automatically
                // and can sometimes cause issues if called prematurely.
                return textContent.items.map(item => (item as TextItem).str).join(' ');
            }).catch(pageError => {
                 console.error(`Error processing page ${i}:`, pageError);
                 return ''; // Return empty string for pages that fail
            })
        );
    }
    
    const pageTexts = await Promise.all(pagePromises);
    fullText = pageTexts.join('\n\n');
    
    // Destroy the PDF document to free up memory after all pages are processed
    if (pdf.destroy) {
        await pdf.destroy();
    }


    return fullText;
}
