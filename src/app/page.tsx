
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

const PRELOADED_TEXTBOOK_PATH = '/quantum-computation-and-quantum-information-nielsen-chuang (2).pdf';

export default function Home(): ReactElement {
  const [bookText, setBookText] = useLocalStorage<string>('bookText', '');
  const [tableOfContents, setTableOfContents] = useLocalStorage<TableOfContentsEntry[]>('tableOfContents', []);
  const [isLoading, setIsLoading] = useState<boolean>(false);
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
  
  const handlePdfLoad = useCallback(async (): Promise<void> => {
    if (isLoading) return;

    setIsLoading(true);
    setError('');
    setBookText('');
    setTableOfContents([]);

    try {
        const text = await extractTextFromPDF(PRELOADED_TEXTBOOK_PATH);
        setBookText(text);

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
    } finally {
        setIsLoading(false);
    }
}, [setBookText, setTableOfContents, toast, isLoading]);


  // Effect to load the preloaded textbook if no book is currently loaded
  useEffect(() => {
    if (isClient && !bookText && !isLoading) { 
        handlePdfLoad();
    }
  }, [isClient, bookText, isLoading, handlePdfLoad]);

  const handleSectionSelect = (title: string) => {
    if (!bookText || !tableOfContents || tableOfContents.length === 0) return;
  
    const sectionIndex = tableOfContents.findIndex(entry => entry.title === title);
    if (sectionIndex === -1) return;
  
    setCurrentSectionTitle(title);
  
    const sectionStartIdentifier = title;
    const nextSection = tableOfContents[sectionIndex + 1];
    const sectionEndIdentifier = nextSection ? nextSection.title : undefined;
  
    const startIndex = bookText.indexOf(sectionStartIdentifier);
    if (startIndex === -1) {
      // Fallback if title with potential markdown is not found
      const cleanTitle = title.replace(/[^a-zA-Z0-9\s]/g, '');
      const bookTextClean = bookText.replace(/[^a-zA-Z0-9\s]/g, '');
      const newStartIndex = bookTextClean.indexOf(cleanTitle);
       if (newStartIndex !== -1) {
            // This is imperfect, but a reasonable fallback
            // We can't reliably find the end without the original formatting
             setSelectedText(bookText.substring(newStartIndex, newStartIndex + 5000));
             return;
       }
      setSelectedText(`Content for "${title}" not found.`);
      return;
    }
  
    let endIndex;
    if (sectionEndIdentifier) {
      endIndex = bookText.indexOf(sectionEndIdentifier, startIndex);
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
            {isLoading && !bookText && (
                 <div className="p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto mt-8" />
                    <p className="text-center text-muted-foreground mt-2">Loading ToC...</p>
                 </div>
            )}
            {tocComponent}
            {error && !isLoading && (
                 <div className="p-4 text-destructive">{error}</div>
            )}
            {!isLoading && bookText && (!tableOfContents || tableOfContents.length === 0) && (
                <div className="p-4 text-muted-foreground">No table of contents found.</div>
            )}
          </div>
            <div className="p-2 border-t">
                <Button variant="ghost" className="w-full justify-start gap-2">
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                </Button>
            </div>
        </aside>

        <main ref={mainContentRef} className="flex-grow flex flex-col overflow-y-auto">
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

          {!bookText && isLoading && (
            <div className="flex-grow flex flex-col items-center justify-center p-8">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-lg text-muted-foreground mt-4 font-headline">Loading Textbook...</p>
              <p className="text-sm text-muted-foreground">This may take a moment.</p>
            </div>
          )}
          
          {bookText && !error && (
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
