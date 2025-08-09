
'use client';

import { useState, type ReactElement, useCallback, useEffect, useRef } from 'react';
import { Loader2, AlertCircle, BookPlus, Play, Pause, Rewind, FastForward } from 'lucide-react';
import { Header } from '@/components/app/header';
import { PdfLoader } from '@/components/app/pdf-loader';
import { useToast } from '@/hooks/use-toast';
import { extractTextFromPDF } from '@/lib/pdf-parser';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function Home(): ReactElement {
  const [bookText, setBookText] = useLocalStorage<string>('bookText', '');
  const [isLoadingText, setIsLoadingText] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  // Speech Synthesis State
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const { toast } = useToast();

  const handlePdfLoad = async (source: File | string): Promise<void> => {
    setIsLoadingText(true);
    setError('');
    setBookText('');
    try {
      const extractedText = await extractTextFromPDF(source);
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
  };

  const handleClearBook = useCallback(() => {
    const synth = synthRef.current;
    if (synth?.speaking) {
      synth.cancel();
    }
    setBookText('');
    setIsPlaying(false);
    setPlaybackProgress(0);
    utteranceRef.current = null;
  }, [setBookText]);

  // Setup utterance and event listeners
  useEffect(() => {
    if (!isClient || !bookText || !synthRef.current) return;
    const synth = synthRef.current;

    const utterance = new SpeechSynthesisUtterance(bookText);
    utteranceRef.current = utterance;

    const handleEnd = () => {
      setIsPlaying(false);
      setPlaybackProgress(100);
    };

    const handleError = (event: SpeechSynthesisErrorEvent) => {
      console.error('Speech synthesis error:', event.error);
      setError(`Speech error: ${event.error}`);
      setIsPlaying(false);
    };

    const handleBoundary = (event: SpeechSynthesisEvent) => {
      if (event.name === 'word' && utteranceRef.current) {
        const progress = (event.charIndex + event.charLength) / (utteranceRef.current.text.length) * 100;
        setPlaybackProgress(progress);
      }
    };

    utterance.addEventListener('end', handleEnd);
    utterance.addEventListener('error', handleError);
    utterance.addEventListener('boundary', handleBoundary);

    return () => {
      utterance.removeEventListener('end', handleEnd);
      utterance.removeEventListener('error', handleError);
      utterance.removeEventListener('boundary', handleBoundary);
      if (synth.speaking) {
        synth.cancel();
      }
    };
  }, [isClient, bookText]);


  const handlePlayPause = useCallback(() => {
    const synth = synthRef.current;
    if (!synth || !utteranceRef.current) return;

    if (synth.speaking) {
      if(synth.paused) {
        synth.resume();
        setIsPlaying(true);
      } else {
        synth.pause();
        setIsPlaying(false);
      }
    } else {
      if (playbackProgress >= 100) {
        setPlaybackProgress(0);
      }
      synth.speak(utteranceRef.current);
      setIsPlaying(true);
    }
  }, [playbackProgress]);


  if (!isClient) {
    return null; // Render nothing on the server to prevent hydration issues
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-8 flex-grow w-full max-w-4xl flex flex-col items-center gap-12">
        {!bookText && !isLoadingText && !error && (
          <div className="w-full pt-16 flex justify-center">
            <PdfLoader onPdfLoad={handlePdfLoad} isLoading={isLoadingText} />
          </div>
        )}

        {isLoadingText && (
          <div className="flex flex-col items-center gap-4 pt-16 text-muted-foreground">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="font-headline text-lg">Reading your textbook...</p>
          </div>
        )}

        {error && !isLoadingText && (
           <Alert variant="destructive" className="w-full">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>An Error Occurred</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {bookText && (
          <div className="w-full flex flex-col gap-8 items-center">
            <Card className="w-full max-w-2xl shadow-lg">
                <CardContent className="p-6 flex flex-col items-center gap-4">
                    <p className="font-headline text-2xl text-primary">Listen to Your Textbook</p>
                    <div className="w-full flex items-center justify-center gap-4">
                        <Button variant="ghost" size="icon" disabled>
                            <Rewind className="h-6 w-6" />
                        </Button>
                        <Button variant="default" size="lg" onClick={handlePlayPause} className="w-24">
                            {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                        </Button>
                         <Button variant="ghost" size="icon" disabled>
                            <FastForward className="h-6 w-6" />
                        </Button>
                    </div>
                    <div className="w-full pt-2">
                        <Progress value={playbackProgress} className="w-full" />
                    </div>
                </CardContent>
            </Card>
            <Button variant="outline" onClick={handleClearBook}>
              <BookPlus className="mr-2" /> Load New Textbook
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
