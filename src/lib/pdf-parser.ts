'use client';
import * as pdfjs from 'pdfjs-dist';

// Load worker from a CDN
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;

export async function extractTextFromPDF(source: File | string): Promise<string> {
  const getDocumentTask = pdfjs.getDocument(
    // The CMapReaderFactory was a likely source of instability. Removing it.
    typeof source === 'string' ? { url: source } : await source.arrayBuffer()
  );

  const pdf = await getDocumentTask.promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    // Use .map and .join('\n') to preserve line breaks from the original document
    const pageText = textContent.items.map(item => ('str' in item ? item.str : '')).join('\n');
    fullText += pageText + '\n\n'; // Add extra space between pages
  }

  // Basic cleanup to handle some common PDF extraction artifacts
  const cleanedText = fullText
    .replace(/•/g, '\n•') // Put bullet points on new lines
    .replace(/\s{3,}/g, '  ') // Reduce large gaps of whitespace
    .replace(/^\s*\n/gm, ''); // Remove empty lines at the start of blocks

  return cleanedText;
}
