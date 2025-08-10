
'use client';

import { useState, useEffect, ReactElement, useRef, useMemo, useCallback } from 'react';
import { Bot, BrainCircuit, BookUp, Menu, Loader2, Play, Pause } from 'lucide-react';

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
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

type StudySession = {
  tableOfContents: TableOfContentsEntry[];
};

// Custom hook to manage the study session state
function useStudySession() {
  const { toast } = useToast();
  const [session, setSession] = useLocalStorage<StudySession | null>('studySession', null);
  const [fullText, setFullText] = useLocalStorage<string | null>('studyFullText', null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [selectedTocTitle, setSelectedTocTitle] = useLocalStorage<string | null>('selectedTocTitle', null);
  const [error, setError] = useState<string | null>(null);

  const [flashcards, setFlashcards] = useLocalStorage<FlashcardType[] | null>('flashcards', null);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);

  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [hasGeneratedAudio, setHasGeneratedAudio] = useLocalStorage('hasGeneratedAudio', false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startNewSession = async (pdfSource: File | string) => {
    setIsLoading(true);
    setError(null);
    setSession(null);
    setFullText(null);
    setSelectedTocTitle(null);
    setFlashcards(null);
    setAudioSrc(null);
    setHasGeneratedAudio(false);

    try {
      setLoadingMessage('Reading your textbook...');
      const extractedText = await extractTextFromPDF(pdfSource);

      if (!extractedText || extractedText.trim().length < 100) {
        throw new Error("Could not extract enough text from the PDF. It might be empty, corrupted, or an image-based PDF.");
      }
      setFullText(extractedText);

      setLoadingMessage('Analyzing the structure...');
      const toc = await extractTableOfContents(extractedText);

      if (toc.length === 0) {
         throw new Error("Could not generate a Table of Contents. The document might have a non-standard format or lack a clear structure.");
      }
      
      const initialSession: StudySession = { tableOfContents: toc };
      setSession(initialSession);
      setSelectedTocTitle(toc[0]?.title); // Select the first chapter by default

    } catch (e: any) {
      console.error(e);
      const errorMessage = e.message || 'An unknown error occurred during processing.';
      setError(errorMessage);
      setSession(null); // Clear session on error
      setFullText(null);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };
  
  const resetSession = () => {
    // Clear state
    setSession(null);
    setFullText(null);
    setSelectedTocTitle(null);
    setError(null);
    setFlashcards(null);
    setAudioSrc(null);
    setIsSpeaking(false);
    setHasGeneratedAudio(false);
    
    // Clear from localStorage via the hook
    // This will trigger updates in other tabs/windows
    useLocalStorage('studySession', null)[1](null);
    useLocalStorage('studyFullText', null)[1](null);
    useLocalStorage('selectedTocTitle', null)[1](null);
    useLocalStorage('flashcards', null)[1](null);
    useLocalStorage('hasGeneratedAudio', false)[1](false);
  };

  const currentText = useMemo(() => {
    if (!fullText || !session?.tableOfContents || !selectedTocTitle) {
      if (session) return 'Welcome! Select a chapter to start.';
      return '';
    }
    
    const toc = session.tableOfContents;
    const entryIndex = toc.findIndex(e => e.title === selectedTocTitle);
    if (entryIndex === -1) return "Chapter not found.";

    const entry = toc[entryIndex];
    
    // This function needs to be robust to find the title in the text.
    // It will look for the title as a whole phrase, ignoring case and leading/trailing whitespace around it.
    const findTitleIndex = (text: string, titleToFind: string, searchFrom = 0): number => {
        // Escape special regex characters from the title string.
        const escapedTitle = titleToFind.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // Create a regex that matches the title, allowing for flexible whitespace and being case-insensitive.
        // It looks for the title potentially preceded by newlines and followed by newlines.
        const regex = new RegExp(`[\\s\\n]${escapedTitle}[\\s\\n]`, 'i');
        
        const subtext = text.substring(searchFrom);
        const match = subtext.search(regex);
        
        // Add 1 to the match index to account for the initial whitespace/newline in the regex pattern.
        return match !== -1 ? match + searchFrom + 1 : -1;
    }

    let startIndex = findTitleIndex(fullText, entry.title);
    
    if (startIndex === -1) {
        return `Could not find the beginning of the chapter "${entry.title}" in the text. The document's text may not match the extracted table of contents.`;
    }
    
    // Find the start of the next section to determine the end of the current one
    let endIndex = fullText.length;
    let nextEntryIndex = entryIndex + 1;
    
    // Look for the next entry in the ToC that is at the same level or higher
    while(nextEntryIndex < toc.length) {
      const nextEntry = toc[nextEntryIndex];
      // A more robust way to find the end is to look for the next chapter,
      // regardless of its level, that isn't a sub-chapter of the current one.
      if (nextEntry.level <= entry.level) {
          // Start searching for the next title *after* the start of the current one.
          const nextTitleIndex = findTitleIndex(fullText, nextEntry.title, startIndex + entry.title.length);
          if (nextTitleIndex !== -1) {
              endIndex = nextTitleIndex;
              break; // Found the next boundary, so we can stop.
          }
      }
      nextEntryIndex++;
    }

    return fullText.substring(startIndex, endIndex);
  }, [fullText, session, selectedTocTitle]);
  
  // Effect to reset AI features when the text changes
  useEffect(() => {
    setFlashcards(null);
    setAudioSrc(null);
    setIsSpeaking(false);
    setHasGeneratedAudio(false);
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
    }
  }, [currentText]);

  const handlePlayPauseAudio = async () => {
    if (isSpeaking) {
      audioRef.current?.pause();
      setIsSpeaking(false);
      return;
    }

    if (audioSrc && audioRef.current) {
      audioRef.current.play();
      setIsSpeaking(true);
      return;
    }

    if(!currentText || currentText.trim().length === 0) return;

    setIsGeneratingAudio(true);
    setLoadingMessage('Generating audio...');
    try {
      // Use a substring to avoid TTS limits, focusing on the start of the chapter.
      const generatedAudioSrc = await textToSpeech(currentText.substring(0, 4800));
      setAudioSrc(generatedAudioSrc);
      setHasGeneratedAudio(true);
    } catch (e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Audio Generation Failed', description: e.message });
    } finally {
      setIsGeneratingAudio(false);
      setLoadingMessage('');
    }
  };

  // Effect to play audio once the source is set
  useEffect(() => {
    if (audioSrc && !isSpeaking && isGeneratingAudio === false) {
      const audio = new Audio(audioSrc);
      audioRef.current = audio;
      audio.play().catch(e => console.error("Audio play failed:", e));
      setIsSpeaking(true);
      audio.onended = () => setIsSpeaking(false);
      audio.onpause = () => setIsSpeaking(false);
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [audioSrc, isGeneratingAudio]);


  const handleGenerateFlashcards = async () => {
    if(!currentText || currentText.trim().length === 0) return;
    setIsGeneratingFlashcards(true);
    setLoadingMessage('Generating flashcards...');
    try {
      // Use a substring to avoid LLM context limits, focusing on the core chapter text.
      const generatedFlashcards = await generateFlashcards(currentText.substring(0, 30000));
      setFlashcards(generatedFlashcards);
      if(generatedFlashcards.length === 0) {
        toast({ title: "FYI", description: "No flashcards could be generated. The text might not contain enough clear facts or concepts." });
      }
    } catch(e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Flashcard Generation Failed', description: e.message });
    } finally {
      setIsGeneratingFlashcards(false);
      setLoadingMessage('');
    }
  }

  return {
    session,
    isLoading: isLoading || isGeneratingFlashcards || isGeneratingAudio,
    loadingMessage,
    error,
    startNewSession,
    resetSession,
    selectedTocTitle,
    setSelectedTocTitle,
    currentText,
    fullText,
    flashcards,
    handleGenerateFlashcards,
    handlePlayPauseAudio,
    isSpeaking,
    hasGeneratedAudio,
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
    currentText,
    fullText,
    flashcards,
    handleGenerateFlashcards,
    handlePlayPauseAudio,
    isSpeaking,
    hasGeneratedAudio
  } = useStudySession();
  const { isMobile, hasMounted } = useIsMobile();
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

  const TableOfContents = ({ className = '' }: { className?: string }) => (
    <div className={className}>
      <h2 className="text-xl font-headline text-primary mb-4">Table of Contents</h2>
      <ScrollArea className="flex-grow">
        <nav>
          <ul>
            {session?.tableOfContents.map((item, index) => (
              <li key={`${item.title}-${index}`} className="mb-1">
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

  if (!hasMounted) {
    // Render a placeholder or loader on the server and initial client render
    // to avoid hydration mismatch.
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background">
        <div className="text-center mb-8">
            <h1 className="text-5xl font-bold font-headline text-primary">TextBook Ace</h1>
            <p className="text-muted-foreground text-lg mt-2">Your AI-powered study partner.</p>
        </div>
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
      </main>
    );
  }

  if (!session || !fullText) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background">
        <div className="text-center mb-8">
            <h1 className="text-5xl font-bold font-headline text-primary">TextBook Ace</h1>
            <p className="text-muted-foreground text-lg mt-2">Your AI-powered study partner.</p>
        </div>
        <PdfLoader onPdfLoad={handlePdfLoad} isLoading={isLoading} />
        {isLoading && <p className="mt-4 text-primary animate-pulse">{loadingMessage}</p>}
        {error && (
            <Card className="mt-4 w-full max-w-lg bg-destructive/10 border-destructive/50">
                <CardHeader>
                    <CardTitle className="text-destructive">Error Processing PDF</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-destructive/90">{error}</p>
                </CardContent>
            </Card>
        )}
      </main>
    );
  }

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
              <div className="p-4 flex flex-col flex-grow">
                 <TableOfContents className="flex flex-col flex-grow"/>
              </div>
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
              <TextViewer text={currentText} title={selectedTocTitle || ''} fullText={fullText || ''}/>
            </ScrollArea>

            {/* AI Tools Panel */}
            <aside className="w-full md:w-96 border-t md:border-t-0 md:border-l border-border p-4 flex flex-col gap-4">
                <h2 className="text-xl font-headline text-primary text-center">Study Tools</h2>
                
                {/* Step 1: Read Aloud */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                            <Bot /> Read Aloud
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-center items-center">
                         <Button onClick={handlePlayPauseAudio} disabled={isLoading || !currentText} size="lg">
                            {isGeneratingAudio ? (
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            ) : isSpeaking ? (
                              <Pause className="mr-2 h-5 w-5" />
                            ) : (
                              <Play className="mr-2 h-5 w-5" />
                            )}
                            {isSpeaking ? 'Pause' : 'Read Aloud'}
                         </Button>
                    </CardContent>
                </Card>

                {/* Step 2: Flashcards (Conditional) */}
                <div className={`transition-opacity duration-500 ${hasGeneratedAudio ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                   <Card>
                       <CardHeader>
                           <CardTitle className="text-sm font-medium flex items-center gap-2">
                               <BrainCircuit /> Flashcards
                           </CardTitle>
                       </CardHeader>
                       <CardContent className="flex flex-col justify-center items-center min-h-[120px]">
                           {isGeneratingFlashcards ? (
                              <Loader2 className="w-8 h-8 text-primary animate-spin" />
                           ) : flashcards ? (
                              flashcards.length > 0 ? (
                                <Carousel className="w-full max-w-xs">
                                    <CarouselContent>
                                      {flashcards.map((card, index) => (
                                        <CarouselItem key={index}>
                                            <Card className="h-48 flex items-center justify-center p-6 text-center">
                                                <ScrollArea className="h-full w-full">
                                                  <div className="flex flex-col justify-center h-full">
                                                    <p className="font-semibold">{card.question}</p>
                                                    <p className="text-muted-foreground mt-2">{card.answer}</p>
                                                  </div>
                                                </ScrollArea>
                                            </Card>
                                        </CarouselItem>
                                      ))}
                                    </CarouselContent>
                                    <CarouselPrevious />
                                    <CarouselNext />
                                 </Carousel>
                              ) : (
                                <div className="text-center text-sm text-muted-foreground">
                                  <p>No flashcards could be generated for this section.</p>
                                  <Button variant="outline" size="sm" className="mt-4" onClick={handleGenerateFlashcards}>Try Again</Button>
                                </div>
                              )
                           ) : (
                              <Button onClick={handleGenerateFlashcards} disabled={isLoading || !currentText || !hasGeneratedAudio}>
                                <BrainCircuit className="mr-2 h-4 w-4" />
                                Generate Flashcards
                              </Button>
                           )}
                       </CardContent>
                   </Card>
                </div>
            </aside>
        </div>
      </main>
    </div>
  );
}
