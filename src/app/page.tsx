
'use client';

import { useState, type ReactElement, useCallback, useEffect, useRef } from 'react';
import { Loader2, AlertCircle, BookOpen, Play, Pause, BrainCircuit } from 'lucide-react';
import { Header } from '@/components/app/header';
import { useToast } from '@/hooks/use-toast';
import { extractTextFromPDF } from '@/lib/pdf-parser';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateStudySession, type StudySessionOutput } from '@/ai/flows/study-session-flow';
import type { FlashcardType } from '@/types';
import { FlashcardViewer } from '@/components/app/flashcard-viewer';

const PRELOADED_TEXTBOOK_PATH = '/home/user/studio/docs/quantum-computation-and-quantum-information-nielsen-chuang (2).pdf';
const TEXTBOOK_CHUNK_SIZE = 2000; // Number of characters to process at a time

export default function Home(): ReactElement {
  const [bookText, setBookText] = useLocalStorage<string>('bookText', '');
  const [isLoadingText, setIsLoadingText] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  // Study Session State
  const [currentChunkIndex, setCurrentChunkIndex] = useLocalStorage('currentChunkIndex', 0);
  const [currentTextChunk, setCurrentTextChunk] = useState('');
  const [isGeneratingSession, setIsGeneratingSession] = useState(false);
  const [sessionData, setSessionData] = useState<StudySessionOutput | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { toast } = useToast();
  
  // Set isClient to true only on the client-side
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handlePdfLoad = useCallback(async (): Promise<void> => {
    if (isLoadingText) return;
    setIsLoadingText(true);
    setError('');
    
    // Clear all previous state
    setBookText('');
    setSessionData(null);
    setCurrentChunkIndex(0);
    setCurrentTextChunk('');

    try {
      const extractedText = await extractTextFromPDF(PRELOADED_TEXTBOOK_PATH);
      setBookText(extractedText);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to load PDF: ${message}`);
      toast({
        variant: 'destructive',
        title: 'PDF Loading Error',
        description: `Could not process the PDF. ${message}`,
      });
    } finally {
      setIsLoadingText(false);
    }
  }, [setBookText, setCurrentChunkIndex, toast, isLoadingText]);
  
  // Effect to load the preloaded textbook if no book is currently loaded
  useEffect(() => {
    if (isClient && !bookText && !isLoadingText) { 
        handlePdfLoad();
    }
  }, [isClient, bookText, isLoadingText, handlePdfLoad]);

  // Effect to set the current text chunk based on the book text and index
  useEffect(() => {
    if (bookText) {
      const start = currentChunkIndex * TEXTBOOK_CHUNK_SIZE;
      const end = start + TEXTBOOK_CHUNK_SIZE;
      setCurrentTextChunk(bookText.substring(start, end));
    }
  }, [bookText, currentChunkIndex]);


  const handleStartStudySession = useCallback(async () => {
    if (!currentTextChunk) return;
    
    setIsGeneratingSession(true);
    setSessionData(null);
    setError('');

    if (audioRef.current) {
        audioRef.current.pause();
    }

    try {
      const result = await generateStudySession({ text: currentTextChunk });
      setSessionData(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate study session: ${message}`);
      toast({
        variant: 'destructive',
        title: 'Generation Error',
        description: `Could not generate study session. ${message}`,
      });
    } finally {
      setIsGeneratingSession(false);
    }
  }, [currentTextChunk, toast]);

  // Auto-play audio when session data is available
  useEffect(() => {
    if (sessionData?.audioDataUri && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio play failed", e));
    }
  }, [sessionData]);

  const handlePlayPause = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleStop = () => {
     if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    // The flashcards are already generated, stopping just pauses audio.
  }

  const handleNextSection = () => {
    if (audioRef.current) {
        audioRef.current.pause();
    }
    setSessionData(null);
    setIsPlaying(false);
    setCurrentChunkIndex(prev => prev + 1);
  };
  
  if (!isClient) {
    // Render a static loading state on the server to prevent hydration errors.
    return (
       <div className="flex flex-col min-h-screen bg-background text-foreground">
        <Header />
         <main className="container mx-auto px-4 py-8 flex-grow w-full max-w-4xl flex flex-col items-center gap-8">
            <div className="flex flex-col items-center gap-4 pt-16 text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-headline text-lg">Loading Textbook Ace...</p>
            </div>
         </main>
      </div>
    );
  }
  
  const showLoadingIndicator = isLoadingText || (isClient && !bookText);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-8 flex-grow w-full max-w-4xl flex flex-col items-center gap-8">
        {showLoadingIndicator && (
           <div className="flex flex-col items-center gap-4 pt-16 text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-headline text-lg">Loading your textbook...</p>
            </div>
        )}

        {error && !showLoadingIndicator && (
           <Alert variant="destructive" className="w-full">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>An Error Occurred</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {bookText && !showLoadingIndicator && (
          <div className="w-full flex flex-col gap-6">
              <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl text-primary flex items-center gap-3">
                        <BookOpen className="h-6 w-6"/>
                        <span>Textbook Content</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="font-body text-base leading-relaxed max-h-[50vh] overflow-y-auto p-4 border rounded-md">
                        <p>{currentTextChunk || "Press 'Start Studying' to load the first section."}</p>
                    </div>
                </CardContent>
              </Card>

            {!sessionData && !isGeneratingSession && (
                <div className="flex justify-center">
                    <Button size="lg" onClick={handleStartStudySession}>
                        <Play className="mr-2" /> Start Studying This Section
                    </Button>
                </div>
            )}
            
            {isGeneratingSession && (
                 <div className="flex flex-col items-center gap-4 pt-8 text-muted-foreground">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <p className="font-headline text-lg">Preparing your study session...</p>
                    <p className="text-sm">Generating audio and flashcards.</p>
                </div>
            )}

            {sessionData && (
                <div className="w-full flex flex-col gap-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-2xl text-primary flex items-center gap-3">
                                <BrainCircuit className="h-6 w-6"/>
                                <span>Quiz Yourself</span>
                            </CardTitle>
                        </CardHeader>
                         <CardContent>
                            {sessionData.flashcards.length > 0 ? (
                                <FlashcardViewer flashcards={sessionData.flashcards} />
                            ) : (
                                <p className="text-muted-foreground text-center">No flashcards could be generated for this section.</p>
                            )}
                         </CardContent>
                    </Card>

                     <div className="flex flex-col items-center gap-4">
                        <div className="flex items-center justify-center gap-4">
                            <Button size="lg" onClick={handlePlayPause} className="w-32">
                                {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                            </Button>
                            <Button size="lg" variant="destructive" onClick={handleStop} className="w-32">
                                Stop
                            </Button>
                        </div>
                        <audio
                            ref={audioRef}
                            src={sessionData.audioDataUri}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            onEnded={() => setIsPlaying(false)}
                            className="hidden"
                          />
                    </div>
                     <div className="w-full flex justify-center">
                      <Button variant="outline" onClick={handleNextSection}>
                         Continue to Next Section
                      </Button>
                    </div>
                </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

