
'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { getPdfDocument, renderPage } from '@/lib/pdf-parser';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { useToast } from '@/hooks/use-toast';

interface PdfViewerProps {
  pdfUrl: string;
  pageNumber: number;
}

export function PdfViewer({ pdfUrl, pageNumber }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Effect to load the PDF document
  useEffect(() => {
    setIsLoading(true);
    const loadPdf = async () => {
      try {
        const pdfDoc = await getPdfDocument(pdfUrl);
        setPdf(pdfDoc);
      } catch (error: any) {
        console.error("Failed to load PDF:", error);
        toast({
            variant: 'destructive',
            title: 'Failed to load PDF',
            description: error.message || 'The file may be corrupted or inaccessible.'
        });
      }
    };
    loadPdf();

    return () => {
        pdf?.destroy();
        setPdf(null);
    }
  }, [pdfUrl, toast]);

  // Effect to render the current page when pdf or pageNumber changes
  useEffect(() => {
    if (pdf && canvasRef.current) {
      setIsLoading(true);
      renderPage(pdf, pageNumber, canvasRef.current).finally(() => {
        setIsLoading(false);
      });
    }
  }, [pdf, pageNumber]);

  return (
    <div className="flex justify-center items-start relative min-h-[80vh]">
        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )}
        <canvas 
            ref={canvasRef} 
            className="rounded-md shadow-lg"
            data-ai-hint="textbook page"
        />
    </div>
  );
}
