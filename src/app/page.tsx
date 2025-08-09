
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
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';

export default function Home(): ReactElement {
  const [bookText, setBookText] = useLocalStorage<string>('bookText', '');
  const [isLoadingText, setIsLoadingText] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  // Audio state
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [audioUrl, setAudioUrl] = useLocalStorage<string | null>('audioUrl', null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const { toast } = useToast();

  const handlePdfLoad = async (source: File | string): Promise<void> => {
    setIsLoadingText(true);
    setError('');
    setBookText('');
    setAudioUrl(null); // Clear previous audio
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
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setBookText('');
    setAudioUrl(null);
    setIsPlaying(false);
    setPlaybackProgress(0);
  }, [setBookText, setAudioUrl]);

  const handleSynthesizeAudio = useCallback(async () => {
    if (!bookText) return;
    setIsSynthesizing(true);
    setError('');
    try {
      const { media } = await textToSpeech(bookText);
      setAudioUrl(media);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to synthesize audio: ${message}`);
       toast({
        variant: 'destructive',
        title: 'Audio Synthesis Error',
        description: `Could not generate audio. ${message}`,
      });
    } finally {
      setIsSynthesizing(false);
    }
  }, [bookText, setAudioUrl, toast]);

  // Effect to synthesize audio when bookText is available and audioUrl is not
  useEffect(() => {
    if (bookText && !audioUrl && !isSynthesizing && isClient) {
      handleSynthesizeAudio();
    }
  }, [bookText, audioUrl, isSynthesizing, isClient, handleSynthesizeAudio]);


  const handlePlayPause = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const progress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setPlaybackProgress(progress);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setPlaybackProgress(100);
  };
  
  const handleSeek = (direction: 'forward' | 'backward') => {
    if(audioRef.current) {
      const newTime = audioRef.current.currentTime + (direction === 'forward' ? 10 : -10);
      audioRef.current.currentTime = Math.max(0, newTime);
    }
  }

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

        {(isLoadingText || isSynthesizing) && (
          <div className="flex flex-col items-center gap-4 pt-16 text-muted-foreground">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="font-headline text-lg">{isLoadingText ? 'Reading your textbook...' : 'Generating audio...'}</p>
            <p className="text-sm text-center max-w-md">
              {isSynthesizing && 'This can take a few moments for longer texts. Please be patient.'}
            </p>
          </div>
        )}

        {error && !(isLoadingText || isSynthesizing) && (
           <Alert variant="destructive" className="w-full">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>An Error Occurred</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {bookText && !isSynthesizing && audioUrl && (
          <div className="w-full flex flex-col gap-8 items-center">
            <Card className="w-full max-w-2xl shadow-lg">
                <CardContent className="p-6 flex flex-col items-center gap-4">
                    <p className="font-headline text-2xl text-primary">Listen to Your Textbook</p>
                    <audio
                        ref={audioRef}
                        src={audioUrl}
                        onTimeUpdate={handleTimeUpdate}
                        onEnded={handleAudioEnded}
                        onLoadedMetadata={() => {
                          // Ready to play
                        }}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        className="hidden"
                    />
                    <div className="w-full flex items-center justify-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => handleSeek('backward')}>
                            <Rewind className="h-6 w-6" />
                        </Button>
                        <Button variant="default" size="lg" onClick={handlePlayPause} className="w-24">
                            {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                        </Button>
                         <Button variant="ghost" size="icon" onClick={() => handleSeek('forward')}>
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
