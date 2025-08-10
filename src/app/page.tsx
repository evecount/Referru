
'use client';

import { useState, type ReactElement, useCallback, useEffect, useMemo, useRef } from 'react';
import { Loader2, AlertCircle, Menu, X, Settings } from 'lucide-react';

import { Header } from '@/components/app/header';
import { TableOfContents } from '@/components/app/table-of-contents';
import { TextViewer } from '@/components/app/text-viewer';
import { StudyControls } from '@/components/app/study-controls';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';

import { extractTextFromPDF } from '@/lib/pdf-parser';
import { extractTableOfContents } from '@/ai/flows/extract-toc-flow';
import type { TableOfContentsEntry } from '@/types';
import { PdfLoader } from '@/components/app/pdf-loader';


export default function Home(): ReactElement {
  const [bookText, setBookText] = useLocalStorage<string>('bookText', '');
  const [tableOfContents, setTableOfContents] = useLocalStorage<TableOfContentsEntry[]>('tableOfContents', []);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [error, setError] = useState<string>('');
  const [isTocOpen, setIsTocOpen] = useState<boolean>(true);
  const [isClient, setIsClient] = useState(false);
  const [selectedText, setSelectedText] = useState<string>('');
  const [currentSectionTitle, setCurrentSectionTitle] = useState<string>('');

  const { toast } = useToast();
  const mainContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsClient(true);
    if (window.innerWidth < 768) {
        setIsTocOpen(false);
    }
  }, []);
  
  const handlePdfLoad = useCallback(async (source: File | string): Promise<void> => {
    setIsLoading(true);
    setError('');
    setBookText('');
    setTableOfContents([]);

    try {
        setLoadingStatus('Extracting text from PDF...');
        const text = await extractTextFromPDF(source);
         if (!text || text.trim() === '') {
            throw new Error("No text was extracted from the PDF. The file might be empty, corrupted, or contain only images.");
        }
        setBookText(text);

        setLoadingStatus('Generating Table of Contents...');
        const toc = await extractTableOfContents(text);
        setTableOfContents(toc);

    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to load or process PDF: ${message}`);
        toast({
            variant: 'destructive',
            title: 'PDF Error',
            description: `Could not process the PDF. ${message}`,
        });
        setBookText('');
        setTableOfContents([]);
    } finally {
        setIsLoading(false);
        setLoadingStatus('');
    }
}, [setBookText, setTableOfContents, toast]);


  const handleSectionSelect = (title: string) => {
    if (!bookText || !tableOfContents || tableOfContents.length === 0) return;
  
    const sectionIndex = tableOfContents.findIndex(entry => entry.title === title);
    if (sectionIndex === -1) {
        setSelectedText(`Content for "${title}" not found.`);
        return;
    };
  
    setCurrentSectionTitle(title);
  
    const sectionStartIdentifier = title;
    let nextSection: TableOfContentsEntry | undefined = undefined;
    for (let i = sectionIndex + 1; i < tableOfContents.length; i++) {
        if (tableOfContents[i].level <= tableOfContents[sectionIndex].level) {
            nextSection = tableOfContents[i];
            break;
        }
    }
    const sectionEndIdentifier = nextSection ? nextSection.title : undefined;
  
    const startIndex = bookText.indexOf(sectionStartIdentifier);
    if (startIndex === -1) {
      setSelectedText(`Content for "${title}" not found. This may be due to formatting differences in the extracted text.`);
      return;
    }
  
    let endIndex;
    if (sectionEndIdentifier) {
      endIndex = bookText.indexOf(sectionEndIdentifier, startIndex + sectionStartIdentifier.length);
    }
  
    const sectionText = bookText.substring(startIndex, endIndex !== -1 ? endIndex : undefined);
    setSelectedText(sectionText);

    if (mainContentRef.current) {
        mainContentRef.current.scrollTop = 0;
    }
    if (isClient && window.innerWidth < 768) {
      setIsTocOpen(false);
    }
  };

  const handleReset = () => {
    setBookText('');
    setTableOfContents([]);
    setSelectedText('');
    setCurrentSectionTitle('');
    setError('');
  };

  const tocComponent = useMemo(() => (
    tableOfContents && tableOfContents.length > 0 ? (
      <TableOfContents
        entries={tableOfContents}
        onSectionSelect={handleSectionSelect}
        activeSectionTitle={currentSectionTitle}
      />
    ) : null
  ), [tableOfContents, currentSectionTitle, handleSectionSelect]);
  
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

  if (!bookText && !isLoading && !error) {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <div className="flex-grow flex items-center justify-center p-4">
                <PdfLoader onPdfLoad={handlePdfLoad} isLoading={isLoading} />
            </div>
        </div>
    );
  }


  return (
    <div className="flex flex-col h-screen bg-background font-body">
      <Header>
        <div className="flex items-center gap-2">
            <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsTocOpen(!isTocOpen)}
                className="md:hidden"
            >
                {isTocOpen ? <X /> : <Menu />}
                <span className="sr-only">Toggle Table of Contents</span>
            </Button>
        </div>
      </Header>

      <div className="flex flex-grow overflow-hidden">
        <aside
          className={`
            w-80 flex-shrink-0 bg-card border-r transition-all duration-300 ease-in-out
            ${isTocOpen ? 'flex' : 'hidden'}
            md:flex flex-col
          `}
        >
          <div className="p-4 border-b">
            <h2 className="text-lg font-headline font-semibold">Table of Contents</h2>
          </div>
          <div className="flex-grow overflow-y-auto">
            {isLoading && !tableOfContents.length && (
                 <div className="p-4 flex flex-col items-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto mt-8" />
                    <p className="text-center text-muted-foreground mt-2">{loadingStatus || 'Loading...'}</p>
                 </div>
            )}
            {tocComponent}
            {error && !isLoading && (
                 <div className="p-4 text-destructive-foreground bg-destructive rounded-md m-4">{error}</div>
            )}
            {!isLoading && !error && bookText && (!tableOfContents || tableOfContents.length === 0) && (
                <div className="p-4 text-muted-foreground">No table of contents could be generated. The document might be scanned images instead of text.</div>
            )}
          </div>
            <div className="p-2 border-t">
                 <Button variant="outline" className="w-full justify-start gap-2" onClick={handleReset}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12V8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-4"/><path d="M4 8h16"/><path d="m9 16 3-3 3 3"/></svg>
                    <span>Load New Textbook</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2">
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                </Button>
            </div>
        </aside>

        <main ref={mainContentRef} className="flex-grow flex flex-col overflow-y-auto">
          {isLoading && (
            <div className="flex-grow flex flex-col items-center justify-center p-8">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-lg text-muted-foreground mt-4 font-headline">{loadingStatus || 'Loading...'}</p>
              <p className="text-sm text-muted-foreground">This may take a moment.</p>
            </div>
          )}

          {error && !isLoading && (
             <div className="flex-grow flex items-center justify-center p-8">
                <Alert variant="destructive" className="max-w-lg">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error Loading Textbook</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                     <Button onClick={handleReset} className="mt-4">Try Again</Button>
                </Alert>
             </div>
          )}
          
          {bookText && !error && !isLoading && (
            <>
              <TextViewer
                text={selectedText}
                title={currentSectionTitle}
                fullText={bookText}
              />
              <StudyControls selectedText={selectedText} />
            </>
          )}

        </main>
      </div>
    </div>
  );
}
