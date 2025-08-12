
'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { renderPage } from '@/lib/pdf-parser';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';

interface PdfViewerProps {
  pdf: PDFDocumentProxy | null;
  pageNumber: number;
}

export function PdfViewer({ pdf, pageNumber }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Effect to render the current page when pdf or pageNumber changes
  useEffect(() => {
    if (pdf && canvasRef.current) {
      setIsLoading(true);
      renderPage(pdf, pageNumber, canvasRef.current).finally(() => {
        setIsLoading(false);
      });
    } else {
        // If there's no PDF document yet, we are in a loading state.
        setIsLoading(true);
    }
  }, [pdf, pageNumber]);

  return (
    <div className="relative flex justify-center items-start min-h-full">
        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )}
        <canvas 
            ref={canvasRef} 
            className="rounded-md shadow-lg max-w-full h-auto"
            data-ai-hint="textbook page"
        />
    </div>
  );
}

    