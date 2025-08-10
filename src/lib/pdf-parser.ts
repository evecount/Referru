
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, TextItem, getDocument } from 'pdfjs-dist/types/src/display/api';

// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;


async function getPdfDocument(source: File | string): Promise<PDFDocumentProxy> {
    let loadingTask: ReturnType<typeof getDocument>;

    // When a File object is stringified and stored in localStorage, it becomes a plain object.
    // A real File object will have a `arrayBuffer` method. If it's a URL, it will be a string.
    if (typeof source === 'string') {
        const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
        loadingTask = pdfjs.getDocument({ url: proxyUrl + source, CMapReaderFactory: null, StandardFontDataFactory: null });
    } else if (source instanceof File) {
        const arrayBuffer = await source.arrayBuffer();
        loadingTask = pdfjs.getDocument({ data: arrayBuffer, CMapReaderFactory: null, StandardFontDataFactory: null });
    } else {
        // Fallback for when the source is from localStorage and is a URL stored in the pdfSource object
        const source_as_string = (source as any).name;
        if(typeof source_as_string === 'string' && (source_as_string.startsWith('http') || source_as_string.startsWith('blob'))) {
            const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
            loadingTask = pdfjs.getDocument({ url: proxyUrl + source_as_string, CMapReaderFactory: null, StandardFontDataFactory: null });
        } else {
            throw new Error('Unsupported PDF source type. Please re-upload the file.');
        }
    }
    return loadingTask.promise;
}


/**
 * Gets the total number of pages in a PDF.
 * @param source - A File object or a URL string pointing to a PDF.
 * @returns A promise that resolves to the number of pages.
 */
export async function getPageCount(source: File | string): Promise<number> {
    const pdf = await getPdfDocument(source);
    const pageCount = pdf.numPages;
    if (pdf) {
        pdf.destroy();
    }
    return pageCount;
}


/**
 * Extracts text content from a specified range of pages in a PDF file.
 * @param source - A File object or a URL string pointing to a PDF.
 * @param startPage - The page number to start extracting from (inclusive, 1-based).
 * @param endPage - The page number to stop extracting at (inclusive, 1-based).
 * @returns A promise that resolves to the text content of the specified pages.
 */
export async function extractTextFromPages(source: File | string, startPage: number, endPage: number): Promise<string> {
    
    const pdf = await getPdfDocument(source);
    
    if (startPage < 1 || endPage > pdf.numPages || startPage > endPage) {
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
    