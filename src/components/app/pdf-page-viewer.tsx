
'use client';

import { useEffect, useRef, type ReactElement } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Loader2 } from 'lucide-react';

interface PdfPageViewerProps {
  pdfDoc: PDFDocumentProxy | null;
  pageNumber: number;
}

export function PdfPageViewer({ pdfDoc, pageNumber }: PdfPageViewerProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current || pageNumber <= 0) {
      return;
    }

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = canvasRef.current!;
        const context = canvas.getContext('2d');
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          const renderContext = {
            canvasContext: context,
            viewport: viewport,
          };
          await page.render(renderContext).promise;
        }
        
      } catch (error) {
        console.error(`Failed to render page ${pageNumber}:`, error);
        // Optionally, display an error on the canvas itself
      }
    };

    renderPage();

  }, [pdfDoc, pageNumber]);

  if (!pdfDoc) {
    return (
        <div className="flex items-center justify-center w-full h-full bg-muted rounded-lg">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="relative shadow-lg">
      <canvas ref={canvasRef} />
    </div>
  );
}
