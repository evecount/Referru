
'use client';

import { useState, type ReactElement, useCallback, useEffect } from 'react';
import { Loader2, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

import { Header } from '@/components/app/header';
import { TextViewer } from '@/components/app/text-viewer';
import { StudyControls } from '@/components/app/study-controls';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';
import { loadPdfDocument, extractTextFromPage } from '@/lib/pdf-parser';
import { PdfPageViewer } from '@/components/app/pdf-page-viewer';


const PRELOADED_TEXTBOOK_PATH = '/source.pdf';

export default function Home(): ReactElement {
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageText, setPageText] = useState('');
  
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [isClient, setIsClient] = useState(false);
 
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const handlePdfLoad = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError('');
    try {
        const doc = await loadPdfDocument(PRELOADED_TEXTBOOK_PATH);
        setPdfDoc(doc);
        setTotalPages(doc.numPages);
        setCurrentPage(1); // Start at page 1
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to load or process PDF: ${message}`);
        toast({
            variant: 'destructive',
            title: 'PDF Error',
            description: `Could not process the PDF. ${message}`,
        });
        setPdfDoc(null);
    } finally {
        setIsLoading(false);
    }
  }, [toast]);

  // Effect to load the preloaded textbook
  useEffect(() => {
    if (isClient) { 
        handlePdfLoad();
    }
  }, [isClient, handlePdfLoad]);

  // Effect to extract text whenever the page changes
  useEffect(() => {
    if (pdfDoc && currentPage > 0) {
      const extract = async () => {
        setPageText(''); // Clear old text
        try {
            const text = await extractTextFromPage(pdfDoc, currentPage);
            setPageText(text);
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'An unknown error occurred.';
            toast({
                variant: 'destructive',
                title: 'Text Extraction Error',
                description: `Could not extract text from page ${currentPage}. ${message}`,
            });
            setPageText('Could not extract text for this page.');
        }
      };
      extract();
    }
  }, [pdfDoc, currentPage, toast]);

  const goToPreviousPage = () => {
    setCurrentPage(p => Math.max(1, p - 1));
  };

  const goToNextPage = () => {
    setCurrentPage(p => Math.min(totalPages, p + 1));
  };
  
  if (!isClient) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <div className="flex-grow flex items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background font-body">
      <Header />
      
      {isLoading && (
         <div className="flex-grow flex flex-col items-center justify-center p-8">
           <Loader2 className="h-12 w-12 animate-spin text-primary" />
           <p className="text-lg text-muted-foreground mt-4 font-headline">Loading Textbook...</p>
           <p className="text-sm text-muted-foreground">This may take a moment.</p>
         </div>
       )}

      {error && !isLoading && (
         <div className="flex-grow flex items-center justify-center p-8">
            <Alert variant="destructive" className="max-w-lg">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
                 <Button onClick={handlePdfLoad} className="mt-4">Try Reloading</Button>
            </Alert>
         </div>
      )}

      {!isLoading && !error && pdfDoc && (
        <div className="flex flex-grow overflow-hidden">
            {/* PDF Viewer Side */}
            <aside className="w-1/2 flex-shrink-0 bg-secondary/30 border-r flex flex-col items-center justify-start p-4 overflow-y-auto">
                <PdfPageViewer pdfDoc={pdfDoc} pageNumber={currentPage} />
            </aside>

            {/* Text & Controls Side */}
            <main className="flex-grow flex flex-col overflow-y-auto">
                <TextViewer
                    text={pageText}
                    title={pageText ? `Page ${currentPage} of ${totalPages}` : ''}
                />
                <StudyControls selectedText={pageText} />
            </main>
        </div>
      )}

      {/* Footer for pagination */}
      {!isLoading && !error && pdfDoc && (
         <footer className="py-2 px-4 border-t sticky bottom-0 bg-background/80 backdrop-blur-sm z-20 flex-shrink-0">
             <div className="container mx-auto flex items-center justify-center gap-4">
                 <Button onClick={goToPreviousPage} disabled={currentPage <= 1}>
                     <ArrowLeft /> Previous Page
                 </Button>
                 <span className="font-medium text-muted-foreground">
                    Page {currentPage} / {totalPages}
                 </span>
                 <Button onClick={goToNextPage} disabled={currentPage >= totalPages}>
                     Next Page <ArrowRight />
                 </Button>
             </div>
         </footer>
      )}
    </div>
  );
}
