
'use client';

import { useEffect, useRef, useState, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { renderPage } from '@/lib/pdf-parser';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';

interface PdfViewerProps {
  pdf: PDFDocumentProxy | null;
  pageNumber: number;
}

export const PdfViewer = forwardRef<HTMLCanvasElement, PdfViewerProps>(
  ({ pdf, pageNumber }, ref) => {
    const [isLoading, setIsLoading] = useState(true);
    const internalRef = useRef<HTMLCanvasElement>(null);

    // Effect to render the current page when pdf or pageNumber changes
    useEffect(() => {
      const canvas = (ref as React.RefObject<HTMLCanvasElement>)?.current || internalRef.current;
      if (pdf && canvas) {
        setIsLoading(true);
        renderPage(pdf, pageNumber, canvas).finally(() => {
          setIsLoading(false);
        });
      } else {
          // If there's no PDF document yet, we are in a loading state.
          setIsLoading(true);
      }
    }, [pdf, pageNumber, ref]);

    return (
      <div className="relative flex justify-center items-start min-h-full">
          {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-10">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </div>
          )}
          <canvas 
              ref={ref || internalRef}
              className="rounded-md shadow-lg max-w-full h-auto"
              data-ai-hint="textbook page"
          />
      </div>
    );
  }
);
PdfViewer.displayName = "PdfViewer";
