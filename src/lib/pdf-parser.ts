
'use client';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, PDFPageProxy, TextItem, getDocument } from 'pdfjs-dist/types/src/display/api';
import { extractTableOfContentsFromImage } from '@/ai/flows/extract-toc-from-image-flow';
import type { TableOfContentsEntry } from '@/types';


// The worker is sourced from a CDN to avoid build configuration issues.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

async function renderPageToImage(page: PDFPageProxy): Promise<string> {
    const viewport = page.getViewport({ scale: 2 }); // Higher scale for better OCR quality
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    if (!context) {
        throw new Error('Could not get canvas context');
    }

    const renderContext = {
        canvasContext: context,
        viewport: viewport,
    };

    await page.render(renderContext).promise;
    return canvas.toDataURL('image/jpeg', 0.9); // Use JPEG for smaller size
}


/**
 * Extracts all text content from a given PDF file.
 * @param source - A File object or a URL string pointing to a PDF.
 * @returns A promise that resolves to the full text content of the PDF.
 */
export async function extractTextFromPDF(source: File | string): Promise<string> {
    
    let loadingTask: ReturnType<typeof getDocument>;

    if (typeof source === 'string') {
        // To avoid CORS issues in the browser, we tell pdf.js to use a proxy.
        // This is a simple, free CORS proxy that can be used for development.
        const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
        loadingTask = pdfjs.getDocument({ url: proxyUrl + source, CMapReaderFactory: null, StandardFontDataFactory: null });
    } else {
        const arrayBuffer = await source.arrayBuffer();
        loadingTask = pdfjs.getDocument({ data: arrayBuffer, CMapReaderFactory: null, StandardFontDataFactory: null });
    }
  
    const pdf: PDFDocumentProxy = await loadingTask.promise;
    let fullText = '';
  
    const pagePromises: Promise<string>[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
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
    fullText = pageTexts.join('\n\n');
  
    if (pdf) {
        pdf.destroy();
    }
    
    return fullText;
}


/**
 * Tries to extract a ToC using visual analysis (OCR) on the first few pages.
 * @param source - A File object or a URL string pointing to a PDF.
 * @returns A promise that resolves to a Table of Contents array or null.
 */
export async function extractTocViaOcr(source: File | string): Promise<TableOfContentsEntry[] | null> {
    let loadingTask: ReturnType<typeof getDocument>;

    if (typeof source === 'string') {
        const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
        loadingTask = pdfjs.getDocument({ url: proxyUrl + source, CMapReaderFactory: null, StandardFontDataFactory: null });
    } else {
        const arrayBuffer = await source.arrayBuffer();
        loadingTask = pdfjs.getDocument({ data: arrayBuffer, CMapReaderFactory: null, StandardFontDataFactory: null });
    }

    const pdf: PDFDocumentProxy = await loadingTask.promise;
    const maxPagesToScan = Math.min(5, pdf.numPages); // Scan first 5 pages max
    let combinedToc: TableOfContentsEntry[] = [];

    for (let i = 1; i <= maxPagesToScan; i++) {
        try {
            const page = await pdf.getPage(i);
            const imageDataUri = await renderPageToImage(page);
            const tocFromPage = await extractTableOfContentsFromImage(imageDataUri);
            
            if (tocFromPage && tocFromPage.length > 0) {
                combinedToc = [...combinedToc, ...tocFromPage];
            }
            page.cleanup();
        } catch(e) {
            console.error(`Error during visual analysis of page ${i}:`, e)
        }
    }
    
    if (pdf) {
      pdf.destroy();
    }

    // A simple de-duplication step
    if (combinedToc.length > 0) {
      const uniqueTitles = new Set();
      combinedToc = combinedToc.filter(entry => {
        if(uniqueTitles.has(entry.title)){
          return false;
        }
        uniqueTitles.add(entry.title);
        return true;
      })
    }


    return combinedToc.length > 0 ? combinedToc : null;
}
