
'use client';

import { useState, useEffect, ReactElement, useRef, useCallback } from 'react';
import { Bot, BrainCircuit, BookUp, Loader2, Play, Pause, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { getPageCount, extractTextFromPages } from '@/lib/pdf-parser';
import { generateFlashcards } from '@/ai/flows/flashcard-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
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

  const startNewSession = async (pdfSource: File | string) => {
    setIsLoading(true);
    setError(null);
    setCurrentText('');
    setCurrentSection(null);
    setFlashcards(null);
    setAudioSrc(null);
    setSession(null);

    try {
      setLoadingMessage('Analyzing your textbook...');
      
      let sourceUrl: string;
      // If it's a file, create a blob URL. If it's a string, use it directly.
      if (pdfSource instanceof File) {
        sourceUrl = URL.createObjectURL(pdfSource);
      } else {
        sourceUrl = pdfSource;
      }
      
      const pageCount = await getPageCount(sourceUrl);

      if (pageCount === 0) {
        throw new Error("Could not read the PDF. The file might be corrupted or empty.");
      }
      
      const initialSession: StudySession = { pdfSource: sourceUrl, pageCount };
      setSession(initialSession);

    } catch (e: any) {
      console.error(e);
      const errorMessage = e.message || 'An unknown error occurred during processing.';
      setError(errorMessage);
      toast({ variant: "destructive", title: "Error Processing PDF", description: errorMessage, duration: 10000 });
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
        const errorMessage = e.message || 'An unknown error occurred during text extraction.';
        setError(errorMessage);
        toast({ variant: "destructive", title: "Error Extracting Text", description: errorMessage });
    } finally {
        setIsLoading(false);
        setLoadingMessage('');
    }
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
    loadPageRange,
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

function PageSelector({ pageCount, onSelect, isLoading }: { pageCount: number, onSelect: (start: number, end: number) => void, isLoading: boolean }) {
    const [startPage, setStartPage] = useState('1');
    const [endPage, setEndPage] = useState(() => Math.min(10, pageCount).toString());
    const { toast } = useToast();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const start = parseInt(startPage, 10);
        const end = parseInt(endPage, 10);

        if(isNaN(start) || isNaN(end) || start <= 0 || end > pageCount || start > end) {
            toast({ variant: "destructive", title: "Invalid Page Range", description: "Please enter a valid page range." });
            return;
        }
        onSelect(start, end);
    }

    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle>Textbook Loaded</CardTitle>
                <CardDescription>Your textbook has {pageCount} pages. Select a range of pages to start studying.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="flex items-center gap-4">
                    <Input 
                        type="number"
                        value={startPage}
                        onChange={e => setStartPage(e.target.value)}
                        min="1"
                        max={pageCount}
                        className="w-24"
                        aria-label="Start page"
                        disabled={isLoading}
                    />
                     <span className="text-muted-foreground">to</span>
                     <Input 
                        type="number"
                        value={endPage}
                        onChange={e => setEndPage(e.target.value)}
                        min="1"
                        max={pageCount}
                        className="w-24"
                        aria-label="End page"
                        disabled={isLoading}
                    />
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : 'Load Section'}
                        <ArrowRight className="ml-2 h-4 w-4"/>
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}

function WelcomeScreen({ onPdfLoad, isLoading, loadingMessage, error }: { onPdfLoad: (source: File | string) => void, isLoading: boolean, loadingMessage: string, error: string | null }) {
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

function StudyView({
    session,
    isLoading,
    loadingMessage,
    error,
    resetSession,
    loadPageRange,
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
    loadPageRange: (start: number, end: number) => void;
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
        <div className="flex flex-col h-screen bg-background text-foreground font-body">
            <header className="flex items-center justify-between p-4 border-b border-border gap-4">
                <div className="flex-1">
                    <PageSelector pageCount={session.pageCount} onSelect={loadPageRange} isLoading={isLoading} />
                </div>
                <Button onClick={resetSession} variant="outline">
                    <BookUp className="mr-2 h-4 w-4" /> Load New Textbook
                </Button>
            </header>

            {isLoading && !currentText && (
                <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
                    <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                    <p className="text-lg text-primary">{loadingMessage}</p>
                </main>
            )}

            {error && !currentText && (
                <div className="p-4">
                    <Card className="w-full bg-destructive/10 border-destructive/50">
                        <CardHeader>
                            <CardTitle className="text-destructive">Error Extracting Text</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-destructive/90">{error}</p>
                        </CardContent>
                    </Card>
                </div>
            )}

            <main className={`flex-1 flex flex-col md:flex-row overflow-hidden ${isLoading && currentText ? 'opacity-50' : ''}`}>
                <ScrollArea className="flex-1">
                    <TextViewer text={currentText} title={currentSection ? `Pages ${currentSection.start}-${currentSection.end}` : ''} />
                </ScrollArea>

                <aside className="w-full md:w-96 border-t md:border-t-0 md:border-l border-border p-4 flex flex-col gap-4">
                    <h2 className="text-xl font-headline text-primary text-center">Study Tools</h2>
                    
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
                                        <Button variant="link" size="sm" className="mt-2" onClick={handleGenerateFlashcards}>Try Again</Button>
                                    </div>
                                )
                            ) : (
                                <Button onClick={handleGenerateFlashcards} disabled={isLoading || !currentText}>
                                    <BrainCircuit className="mr-2 h-4 w-4" />
                                    Generate Flashcards
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </aside>
            </main>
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

    