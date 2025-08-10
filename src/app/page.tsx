
'use client';

import { useState, useEffect, useCallback, ReactElement } from 'react';
import { BookText, Bot, BrainCircuit, FileUp, Loader2, Play, ChevronLeft, ChevronRight, BookUp, Menu } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { extractTextFromPDF } from '@/lib/pdf-parser';
import { extractTableOfContents } from '@/ai/flows/extract-toc-flow';
import { generateFlashcards } from '@/ai/flows/flashcard-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import type { FlashcardType, TableOfContentsEntry } from '@/types';
import { PdfLoader } from '@/components/app/pdf-loader';
import { TextViewer } from '@/components/app/text-viewer';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';

type StudySession = {
  fullText: string;
  tableOfContents: TableOfContentsEntry[];
  flashcards: FlashcardType[];
  audioSrc: string | null;
};

// Custom hook to manage the study session state
function useStudySession() {
  const { toast } = useToast();
  const [session, setSession] = useLocalStorage<StudySession | null>('studySession', null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [selectedTocTitle, setSelectedTocTitle] = useLocalStorage<string | null>('selectedTocTitle', null);
  const [currentText, setCurrentText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const startNewSession = async (pdfSource: File | string) => {
    setIsLoading(true);
    setError(null);
    setSession(null);
    setSelectedTocTitle(null);
    setCurrentText('');

    try {
      setLoadingMessage('Reading your textbook...');
      const fullText = await extractTextFromPDF(pdfSource);

      if (!fullText) {
        throw new Error("Could not extract text from the PDF. It might be empty or corrupted.");
      }

      setLoadingMessage('Analyzing the structure...');
      const toc = await extractTableOfContents(fullText);

      if (toc.length === 0) {
        throw new Error("Could not generate a Table of Contents. The document might not have a clear structure.");
      }
      
      const initialSession: StudySession = {
        fullText,
        tableOfContents: toc,
        flashcards: [],
        audioSrc: null,
      };

      setSession(initialSession);
      setSelectedTocTitle(toc[0]?.title); // Select the first chapter by default

    } catch (e: any) {
      console.error(e);
      const errorMessage = e.message || 'An unknown error occurred during processing.';
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Error processing PDF',
        description: errorMessage,
      });
      setSession(null); // Clear session on error
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };
  
  const resetSession = () => {
    setSession(null);
    setSelectedTocTitle(null);
    setCurrentText('');
    setError(null);
    // Clear from localStorage
    window.localStorage.removeItem('studySession');
    window.localStorage.removeItem('selectedTocTitle');
  };

  const findTextForTocEntry = (fullText: string, toc: TableOfContentsEntry[], title: string): string => {
    const entryIndex = toc.findIndex(e => e.title === title);
    if (entryIndex === -1) return "Chapter not found.";
    
    const entry = toc[entryIndex];

    // This function attempts to find a sequence of words in the text, allowing for some "slop" (e.g., newlines, spaces)
    const findTitleIndex = (text: string, titleToFind: string, searchFrom = 0): number => {
      // Normalize titles by removing punctuation and extra spaces.
      const words = titleToFind.split(/\s+/).filter(Boolean);
      let currentIndex = searchFrom;
      let firstWordIndex = -1;

      for (let i = 0; i < words.length; i++) {
        const word = words[i];
        // Create a regex to find the word, ignoring case, allowing for variations.
        const regex = new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        const matchIndex = text.substring(currentIndex).search(regex);

        if (matchIndex === -1) return -1; // Word not found

        currentIndex += matchIndex;

        if (i === 0) {
          firstWordIndex = currentIndex;
        }
        
        // If it's not the last word, move index past the found word.
        if (i < words.length - 1) {
            currentIndex += word.length;
        }
      }
      return firstWordIndex;
    }

    const startIndex = findTitleIndex(fullText, entry.title);
    if (startIndex === -1) {
        // Fallback to simpler search if fuzzy search fails
        const simpleIndex = fullText.toLowerCase().indexOf(entry.title.toLowerCase());
        if(simpleIndex === -1) return "Could not find the beginning of the chapter in the text.";
        return fullText.substring(simpleIndex, simpleIndex + 200); // return a snippet
    }
    
    const nextEntry = toc[entryIndex + 1];
    let endIndex = fullText.length;
    
    if (nextEntry) {
      // Start searching for the next chapter title *after* the current one.
      const nextTitleIndex = findTitleIndex(fullText, nextEntry.title, startIndex + entry.title.length);
      if (nextTitleIndex !== -1) {
        endIndex = nextTitleIndex;
      }
    }

    return fullText.substring(startIndex, endIndex);
  };
  
   // Effect to update session when selected ToC item changes
  useEffect(() => {
    if (!session || !selectedTocTitle) {
      setCurrentText(selectedTocTitle === null && session?.fullText ? 'Welcome! Select a chapter to start.' : '');
      return;
    }
    
    const { fullText, tableOfContents } = session;

    const fetchChapterData = async () => {
      setIsLoading(true);
      setLoadingMessage(`Loading ${selectedTocTitle}...`);
      
      const chapterText = findTextForTocEntry(fullText, tableOfContents, selectedTocTitle);
      setCurrentText(chapterText);

      try {
        setLoadingMessage('Generating flashcards...');
        const flashcards = await generateFlashcards(chapterText.substring(0, 30000));
        
        setLoadingMessage('Creating audio summary...');
        const audioSrc = await textToSpeech(chapterText.substring(0, 4500));

        setSession(prev => prev ? { ...prev, flashcards, audioSrc } : null);

      } catch(e: any) {
          console.error(e);
          const errorMessage = e.message || 'An AI-related error occurred.';
          setError(errorMessage);
          toast({
              variant: 'destructive',
              title: 'AI Generation Failed',
              description: errorMessage,
          });
          // Still set the text, just show AI features failed
          setSession(prev => prev ? { ...prev, flashcards: [], audioSrc: null } : null);
      } finally {
        setIsLoading(false);
        setLoadingMessage('');
      }
    };

    if (tableOfContents.length > 0) {
        fetchChapterData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTocTitle, setSession, toast]); 

  return {
    session,
    isLoading,
    loadingMessage,
    error,
    startNewSession,
    resetSession,
    selectedTocTitle,
    setSelectedTocTitle,
    currentText,
  };
}


// Main App Component
export default function StudyPage(): ReactElement {
  const { 
    session, 
    isLoading, 
    loadingMessage, 
    error,
    startNewSession, 
    resetSession,
    selectedTocTitle,
    setSelectedTocTitle,
    currentText 
  } = useStudySession();
  const isMobile = useIsMobile();
  const [isTocOpen, setIsTocOpen] = useState(false);


  const handlePdfLoad = (source: File | string) => {
    startNewSession(source);
  };
  
  const handleTocSelect = (title: string) => {
    setSelectedTocTitle(title);
    if (isMobile) {
      setIsTocOpen(false); // Close sheet on selection
    }
  };

  const ActiveUICard = ({ title, children, icon, className = '' }: { title: string, children: React.ReactNode, icon: React.ReactNode, className?: string }) => (
    <Card className={`h-full flex flex-col ${className}`}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent className="flex-grow">
            {children}
        </CardContent>
    </Card>
  );

  const TableOfContents = ({ className = '' }: { className?: string }) => (
    <div className={className}>
      <h2 className="text-xl font-headline text-primary mb-4">Table of Contents</h2>
      <ScrollArea className="flex-grow">
        <nav>
          <ul>
            {session?.tableOfContents.map((item, index) => (
              <li key={index} className="mb-1">
                <Button
                  variant={selectedTocTitle === item.title ? 'secondary' : 'ghost'}
                  className={`w-full justify-start text-left h-auto py-2 pl-${2 + (item.level * 2)}`}
                  onClick={() => handleTocSelect(item.title)}
                >
                  {item.title}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      </ScrollArea>
      <div className="pt-4 mt-4 border-t border-border">
        <Button onClick={resetSession} variant="outline" className="w-full">
          <BookUp className="mr-2 h-4 w-4" /> Load New Textbook
        </Button>
      </div>
    </div>
  );

  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background">
        <div className="text-center mb-8">
            <h1 className="text-5xl font-bold font-headline text-primary">TextBook Ace</h1>
            <p className="text-muted-foreground text-lg mt-2">Your AI-powered study partner.</p>
        </div>
        <PdfLoader onPdfLoad={handlePdfLoad} isLoading={isLoading} />
        {isLoading && <p className="mt-4 text-primary animate-pulse">{loadingMessage}</p>}
        {error && <p className="mt-4 text-destructive">{error}</p>}
      </main>
    );
  }

  const { flashcards, audioSrc, fullText } = session;

  return (
    <div className="flex h-screen bg-background text-foreground font-body">
      {isMobile ? (
         <Sheet open={isTocOpen} onOpenChange={setIsTocOpen}>
            <header className="fixed top-0 left-0 right-0 flex items-center justify-between p-2 bg-background/80 backdrop-blur-sm border-b border-border z-10 md:hidden">
              <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Open Menu</span>
                  </Button>
              </SheetTrigger>
              <h1 className="text-lg font-headline text-primary truncate px-2">{selectedTocTitle || 'TextBook Ace'}</h1>
               <div className="w-9 h-9"></div>
            </header>
            <SheetContent side="left" className="p-0 flex flex-col">
              <TableOfContents className="p-4 flex flex-col flex-grow"/>
            </SheetContent>
         </Sheet>
      ) : (
        <aside className="w-80 border-r border-border flex flex-col p-4">
          <TableOfContents className="flex flex-col flex-grow"/>
        </aside>
      )}

      {/* Main Content */}
      <main className={`flex-1 flex flex-col overflow-hidden ${isMobile ? 'pt-14' : ''}`}>
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            <ScrollArea className="flex-1">
              <TextViewer text={currentText} title={selectedTocTitle || ''} fullText={fullText}/>
            </ScrollArea>

            {/* AI Tools Panel */}
            <aside className="w-full md:w-96 border-t md:border-t-0 md:border-l border-border p-4 flex flex-col gap-4">
                <h2 className="text-xl font-headline text-primary text-center">Study Tools</h2>
                <div className="grid md:grid-rows-3 gap-4 flex-grow">
                  <ActiveUICard title="Summary" icon={<Bot />}>
                     <div className="h-full flex items-center justify-center">
                        {isLoading && loadingMessage.includes('audio') ? (
                           <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        ) : audioSrc ? (
                           <audio controls src={audioSrc} className="w-full" />
                        ) : (
                           <p className="text-sm text-muted-foreground">Audio summary will appear here.</p>
                        )}
                    </div>
                  </ActiveUICard>
                  <ActiveUICard title="Flashcards" icon={<BrainCircuit />} className="md:row-span-2">
                     <div className="h-full flex items-center justify-center">
                        {isLoading && loadingMessage.includes('flashcards') ? (
                            <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        ) : flashcards && flashcards.length > 0 ? (
                           <Carousel className="w-full max-w-xs">
                              <CarouselContent>
                                {flashcards.map((card, index) => (
                                  <CarouselItem key={index}>
                                      <Card className="h-48 flex items-center justify-center p-6 text-center">
                                          <p>{card.question} - <span className="font-bold">{card.answer}</span></p>
                                      </Card>
                                  </CarouselItem>
                                ))}
                              </CarouselContent>
                              <CarouselPrevious />
                              <CarouselNext />
                           </Carousel>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center">Flashcards for this section will appear here.</p>
                        )}
                    </div>
                  </ActiveUICard>
                </div>
            </aside>
        </div>
      </main>
    </div>
  );
}

    