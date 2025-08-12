
'use client';

import { useState, useEffect, ReactElement, useRef, useCallback } from 'react';
import { Bot, BrainCircuit, BookUp, Loader2, Play, Pause, List, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { getPageCount, extractTextFromPages, renderPageAsImage } from '@/lib/pdf-parser';
import { generateFlashcards } from '@/ai/flows/flashcard-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { extractTableOfContentsFromImages } from '@/ai/flows/extract-toc-from-image-flow';
import type { TableOfContents, TableOfContentsEntry } from '@/ai/flows/extract-toc-flow';
import type { FlashcardType } from '@/types';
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

type StudySession = {
  pdfSource: string;
  pageCount: number;
};

function useStudySession() {
  const { toast } = useToast();
  const [session, setSession] = useLocalStorage<StudySession | null>('studySession', null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const [currentText, setCurrentText] = useState<string>('');
  const [currentSection, setCurrentSection] = useState<{ start: number, end: number} | null>(null)
  
  const [flashcards, setFlashcards] = useState<FlashcardType[] | null>(null);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);

  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [tableOfContents, setTableOfContents] = useState<TableOfContents | null>(null);

  const startNewSession = async (pdfFile: File) => {
    setIsLoading(true);
    setError(null);
    setTableOfContents(null);
    setCurrentText('');
    setCurrentSection(null);
    setFlashcards(null);
    setAudioSrc(null);
    setSession(null);

    try {
      setLoadingMessage('Analyzing your textbook...');
      
      const sourceUrl = URL.createObjectURL(pdfFile);
      
      const pageCount = await getPageCount(sourceUrl);
      if (pageCount === 0) throw new Error("Could not read the PDF.");
      
      const initialSession: StudySession = { pdfSource: sourceUrl, pageCount };
      setSession(initialSession);

      setLoadingMessage('Reading pages with AI Vision...');
      const tocPagesToScan = Math.min(15, pageCount);
      const pageImages = [];
      for (let i = 1; i <= tocPagesToScan; i++) {
        const dataUri = await renderPageAsImage(sourceUrl, i);
        pageImages.push({ pageNumber: i, dataUri });
      }
      
      const tocResult = await extractTableOfContentsFromImages({ pages: pageImages });
      if (tocResult && tocResult.entries.length > 0) {
          setTableOfContents(tocResult);
      } else {
          toast({ title: "No ToC Found", description: "AI could not find a table of contents using vision. You can still load pages manually." });
      }

    } catch (e: any) {
      console.error(e);
      const errorMessage = e.message || 'An unknown error occurred.';
      setError(errorMessage);
      toast({ variant: "destructive", title: "Error Processing PDF", description: errorMessage });
      setSession(null);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const loadPageRange = async (startPage: number, endPage: number) => {
    if (!session) return;
    setIsLoading(true);
    setError(null);
    setLoadingMessage(`Extracting text from pages ${startPage}-${endPage}...`);
    setCurrentText('');
    setFlashcards(null);
    setAudioSrc(null);

    try {
        const text = await extractTextFromPages(session.pdfSource, startPage, endPage);
        setCurrentText(text);
        setCurrentSection({ start: startPage, end: endPage });
        if (!text) {
             toast({ variant: "destructive", title: "Could not extract text", description: "The selected pages might be blank or contain only images." });
        }
    } catch(e: any) {
        console.error(e);
        const errorMessage = e.message || 'An unknown error occurred.';
        setError(errorMessage);
        toast({ variant: "destructive", title: "Error Extracting Text", description: errorMessage });
    } finally {
        setIsLoading(false);
        setLoadingMessage('');
    }
  }

  const loadSectionFromToc = (entryIndex: number) => {
    if(!tableOfContents || !session) return;
    
    const entry = tableOfContents.entries[entryIndex];
    const nextEntry = tableOfContents.entries[entryIndex + 1];

    const startPage = entry.page;
    // If there's a next entry, end one page before it. Otherwise, load 10 pages or to the end of the book.
    const endPage = nextEntry ? nextEntry.page - 1 : Math.min(startPage + 9, session.pageCount);

    loadPageRange(startPage, endPage);
  }
  
  const resetSession = useCallback(() => {
    if (session && session.pdfSource.startsWith('blob:')) {
      URL.revokeObjectURL(session.pdfSource);
    }
    setSession(null);
    setCurrentText('');
    setCurrentSection(null);
    setError(null);
    setFlashcards(null);
    setAudioSrc(null);
    setIsSpeaking(false);
    setIsGeneratingAudio(false);
    setIsGeneratingFlashcards(false);
    setTableOfContents(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [session, setSession]);

  useEffect(() => {
    if (audioSrc) {
        const audio = new Audio(audioSrc);
        audioRef.current = audio;
        const playAudio = async () => {
            try {
                await audio.play();
                setIsSpeaking(true);
            } catch (e) {
                console.error("Audio play failed:", e);
                setIsSpeaking(false);
            }
        };
        playAudio();
        audio.onended = () => setIsSpeaking(false);
        audio.onpause = () => setIsSpeaking(false);
        return () => {
            audio.pause();
            audioRef.current = null;
        };
    }
  }, [audioSrc]);


  const handlePlayPauseAudio = async () => {
    if (isSpeaking && audioRef.current) {
      audioRef.current.pause();
      setIsSpeaking(false);
      return;
    }

    if (!isSpeaking && audioRef.current && audioRef.current.src) {
       try {
            await audioRef.current.play();
            setIsSpeaking(true);
        } catch (e) {
            console.error("Audio replay failed:", e);
        }
       return;
    }

    if(!currentText || currentText.trim().length === 0 || isGeneratingAudio) return;

    setIsGeneratingAudio(true);
    setAudioSrc(null);
    try {
      const generatedAudioSrc = await textToSpeech(currentText.substring(0, 4800));
      setAudioSrc(generatedAudioSrc);
    } catch (e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Audio Generation Failed', description: e.message });
      setAudioSrc(null);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    if(!currentText || currentText.trim().length === 0) return;
    setIsGeneratingFlashcards(true);
    setFlashcards(null);
    try {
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
    }
  }

  return {
    session,
    isLoading,
    loadingMessage,
    error,
    startNewSession,
    resetSession,
    tableOfContents,
    loadSectionFromToc,
    currentText,
    currentSection,
    flashcards,
    handleGenerateFlashcards,
    isGeneratingFlashcards,
    isGeneratingAudio,
    handlePlayPauseAudio,
    isSpeaking,
  };
}


function WelcomeScreen({ onPdfLoad, isLoading, loadingMessage, error }: { onPdfLoad: (file: File) => void, isLoading: boolean, loadingMessage: string, error: string | null }) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background">
            <div className="text-center mb-8">
                <h1 className="text-5xl font-bold font-headline text-primary">TextBook Ace</h1>
                <p className="text-muted-foreground text-lg mt-2">Your AI-powered study partner.</p>
            </div>
            <PdfLoader onPdfLoad={onPdfLoad} isLoading={isLoading} />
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

function TableOfContentsView({ toc, onSelect, isLoading }: { toc: TableOfContents, onSelect: (index: number) => void, isLoading: boolean }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                    <List /> Table of Contents
                </CardTitle>
                <CardDescription>Select a section to start studying.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-96 pr-4">
                    <div className="space-y-2">
                        {toc.entries.map((entry: TableOfContentsEntry, index) => (
                            <Button 
                                key={index} 
                                variant="ghost" 
                                className="w-full justify-start text-left h-auto"
                                onClick={() => onSelect(index)}
                                disabled={isLoading}
                            >
                                <span className="text-muted-foreground mr-2 w-8 text-right">{entry.page}</span>
                                <span className="flex-1">{entry.title}</span>
                            </Button>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    )
}

function StudyView({
    session,
    isLoading,
    loadingMessage,
    error,
    resetSession,
    tableOfContents,
    loadSectionFromToc,
    currentText,
    currentSection,
    flashcards,
    handleGenerateFlashcards,
    isGeneratingFlashcards,
    handlePlayPauseAudio,
    isSpeaking,
    isGeneratingAudio,
}: {
    session: StudySession;
    isLoading: boolean;
    loadingMessage: string;
    error: string | null;
    resetSession: () => void;
    tableOfContents: TableOfContents | null;
    loadSectionFromToc: (index: number) => void;
    currentText: string;
    currentSection: { start: number; end: number } | null;
    flashcards: FlashcardType[] | null;
    handleGenerateFlashcards: () => void;
    isGeneratingFlashcards: boolean;
    handlePlayPauseAudio: () => void;
    isSpeaking: boolean;
    isGeneratingAudio: boolean;
}) {
    return (
        <div className="flex flex-col md:flex-row h-screen bg-background text-foreground font-body">
            <aside className="w-full md:w-[350px] lg:w-[400px] border-r border-border p-4 flex flex-col gap-4 bg-secondary/20">
                 <header className="flex items-center justify-between p-2">
                    <h1 className="text-xl font-bold font-headline text-primary">TextBook Ace</h1>
                    <Button onClick={resetSession} variant="outline" size="sm">
                        <BookUp className="mr-2 h-4 w-4" /> New
                    </Button>
                </header>
                {tableOfContents ? (
                    <TableOfContentsView toc={tableOfContents} onSelect={loadSectionFromToc} isLoading={isLoading} />
                ) : isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full">
                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        <p className="mt-2 text-sm text-muted-foreground">{loadingMessage || 'Analyzing ToC...'}</p>
                    </div>
                ) : (
                    <Card className="flex-1">
                        <CardHeader>
                            <CardTitle>No Table of Contents</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <p className="text-sm text-muted-foreground">The AI could not detect a table of contents. You may still load pages manually (coming soon).</p>
                        </CardContent>
                    </Card>
                )}
            </aside>

            <div className="flex-1 flex flex-col overflow-hidden">
                {isLoading && !currentText && (
                    <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
                        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                        <p className="text-lg text-primary">{loadingMessage}</p>
                    </main>
                )}

                 {error && !currentText && (
                    <div className="p-4">
                        <Card className="w-full bg-destructive/10 border-destructive/50">
                            <CardHeader><CardTitle className="text-destructive">Error</CardTitle></CardHeader>
                            <CardContent><p className="text-destructive/90">{error}</p></CardContent>
                        </Card>
                    </div>
                )}


                <main className={`flex-1 flex flex-col md:flex-row overflow-hidden ${isLoading && currentText ? 'opacity-50' : ''}`}>
                    <ScrollArea className="flex-1">
                        <TextViewer text={currentText} title={currentSection ? `Pages ${currentSection.start}-${currentSection.end}` : ''} />
                    </ScrollArea>

                    <aside className="w-full md:w-80 lg:w-96 border-t md:border-t-0 md:border-l border-border p-4 flex flex-col gap-4">
                        <h2 className="text-xl font-headline text-primary text-center">Study Tools</h2>
                        
                        <Card>
                            <CardHeader><CardTitle className="text-sm font-medium flex items-center gap-2"><Bot /> Read Aloud</CardTitle></CardHeader>
                            <CardContent className="flex justify-center items-center">
                                <Button onClick={handlePlayPauseAudio} disabled={isLoading || !currentText} size="lg">
                                    {isGeneratingAudio ? (<Loader2 className="mr-2 h-5 w-5 animate-spin" />) : isSpeaking ? (<Pause className="mr-2 h-5 w-5" />) : (<Play className="mr-2 h-5 w-5" />)}
                                    {isSpeaking ? 'Pause' : 'Read Aloud'}
                                </Button>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader><CardTitle className="text-sm font-medium flex items-center gap-2"><BrainCircuit /> Flashcards</CardTitle></CardHeader>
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
                                            <p>No flashcards generated.</p>
                                            <Button variant="link" size="sm" className="mt-2" onClick={handleGenerateFlashcards}>Try Again</Button>
                                        </div>
                                    )
                                ) : (
                                    <Button onClick={handleGenerateFlashcards} disabled={isLoading || !currentText}>
                                        <BrainCircuit className="mr-2 h-4 w-4" /> Generate
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    </aside>
                </main>
            </div>
        </div>
    );
}

export default function StudyPage(): ReactElement {
  const studySessionProps = useStudySession();
  
  if (!studySessionProps.session) {
    return (
      <WelcomeScreen 
        onPdfLoad={studySessionProps.startNewSession} 
        isLoading={studySessionProps.isLoading}
        loadingMessage={studySessionProps.loadingMessage}
        error={studySessionProps.error}
      />
    );
  }

  return <StudyView {...studySessionProps} session={studySessionProps.session} />;
}
