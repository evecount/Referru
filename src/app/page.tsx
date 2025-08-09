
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
import { generateFlashcards, type GenerateFlashcardsOutput } from '@/ai/flows/flashcard-flow';
import { TextViewer } from '@/components/app/text-viewer';
import { StudyControls } from '@/components/app/study-controls';
import { FlashcardViewer } from '@/components/app/flashcard-viewer';

// We can use a reference to the pre-uploaded textbook.
// In a real app, you might use a file from a public URL or a file management service.
const PRELOADED_TEXTBOOK_PATH = '/home/user/studio/docs/quantum-computation-and-quantum-information-nielsen-chuang (2).pdf';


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
  const [playbackPosition, setPlaybackPosition] = useLocalStorage<number>('playbackPosition', 0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Study state
  const [selectedText, setSelectedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [flashcards, setFlashcards] = useState<GenerateFlashcardsOutput | null>(null);

  const { toast } = useToast();

  const handlePdfLoad = useCallback(async (source: File | string): Promise<void> => {
    setIsLoadingText(true);
    setError('');
    // We keep the old text until the new one is loaded to avoid flicker
    // setBookText(''); 
    setAudioUrl(null);
    setFlashcards(null);
    setSelectedText('');
    setPlaybackPosition(0);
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
  }, [setBookText, setAudioUrl, toast, setPlaybackPosition]);
  
  
  useEffect(() => {
    setIsClient(true);
    // Automatically load the pre-selected textbook if no text is currently loaded.
    if (!bookText && !isLoadingText) { // Make sure not to trigger while loading
        handlePdfLoad(PRELOADED_TEXTBOOK_PATH);
    }
  }, []);


  const handleClearBook = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setBookText('');
    setAudioUrl(null);
    setIsPlaying(false);
    setPlaybackProgress(0);
    setPlaybackPosition(0);
    setSelectedText('');
    setFlashcards(null);
  }, [setBookText, setAudioUrl, setPlaybackPosition]);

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

  useEffect(() => {
    // Only synthesize if we have book text, no audio, not already synthesizing, and on the client.
    if (bookText && !audioUrl && !isSynthesizing && isClient) {
      handleSynthesizeAudio();
    }
  }, [bookText, audioUrl, isSynthesizing, isClient, handleSynthesizeAudio]);
  
  // Effect to restore playback position
  useEffect(() => {
    if(audioRef.current && audioUrl && playbackPosition > 0) {
      audioRef.current.currentTime = playbackPosition;
    }
  }, [audioUrl, playbackPosition]);

  const handleSelectionChange = useCallback((text: string) => {
    setSelectedText(text);
  }, []);

  const handleGenerateFlashcards = useCallback(async () => {
    if (!selectedText) return;
    setIsGenerating(true);
    setFlashcards(null);
    setError('');
    try {
      const generatedContent = await generateFlashcards({ text: selectedText });
      setFlashcards(generatedContent);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate content: ${message}`);
      toast({
        variant: 'destructive',
        title: 'Generation Error',
        description: `Could not generate flashcards. ${message}`,
      });
    } finally {
      setIsGenerating(false);
    }
  }, [selectedText, toast]);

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
      setPlaybackPosition(audioRef.current.currentTime);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setPlaybackProgress(100);
    setPlaybackPosition(0);
  };
  
  const handleSeek = (direction: 'forward' | 'backward') => {
    if(audioRef.current) {
      const newTime = audioRef.current.currentTime + (direction === 'forward' ? 10 : -10);
      audioRef.current.currentTime = Math.max(0, newTime);
    }
  }

  if (!isClient) {
    // Render a static loading state on the server to prevent hydration errors.
    return (
       <div className="flex flex-col min-h-screen bg-background text-foreground">
        <Header />
         <main className="container mx-auto px-4 py-8 flex-grow w-full max-w-7xl flex flex-col items-center gap-8">
            <div className="flex flex-col items-center gap-4 pt-16 text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-headline text-lg">Loading Textbook Ace...</p>
            </div>
         </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-8 flex-grow w-full max-w-7xl flex flex-col items-center gap-8">
        {!bookText && !isLoadingText && !error && (
          <div className="w-full pt-16 flex justify-center">
             {/* Show loader while preloading the default textbook */}
             <div className="flex flex-col items-center gap-4 pt-16 text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-headline text-lg">Loading your textbook...</p>
            </div>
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

        {bookText && !(isLoadingText || isSynthesizing) && (
          <div className="w-full flex flex-col gap-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="flex flex-col gap-4">
                <p className="font-headline text-2xl text-primary">Textbook Content</p>
                <TextViewer text={bookText} onSelectionChange={handleSelectionChange} />
              </div>
              <div className="flex flex-col gap-4">
                 <p className="font-headline text-2xl text-primary">Study Zone</p>
                <StudyControls
                  selectedText={selectedText}
                  onGenerateFlashcards={handleGenerateFlashcards}
                  isGenerating={isGenerating}
                />
                 {flashcards && flashcards.flashcards.length > 0 && (
                  <FlashcardViewer flashcards={flashcards.flashcards} />
                )}
                 {flashcards && flashcards.flashcards.length === 0 && !isGenerating &&(
                   <Card>
                      <CardContent className="p-6">
                        <p className="text-muted-foreground">No flashcards were generated for the selected text. Try selecting a larger or different portion of the text.</p>
                      </CardContent>
                    </Card>
                 )}
              </div>
            </div>

            {audioUrl && (
              <Card className="w-full shadow-lg sticky bottom-4">
                  <CardContent className="p-4 flex flex-col items-center gap-3">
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
                      <div className="w-full pt-1">
                          <Progress value={playbackProgress} className="w-full" />
                          <audio
                            ref={audioRef}
                            src={audioUrl}
                            onTimeUpdate={handleTimeUpdate}
                            onEnded={handleAudioEnded}
                            onLoadedMetadata={() => { 
                               if(audioRef.current && playbackPosition > 0) {
                                  audioRef.current.currentTime = playbackPosition;
                               }
                            }}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            className="hidden"
                          />
                      </div>
                  </CardContent>
              </Card>
            )}

            <div className="w-full flex justify-center">
              <Button variant="outline" onClick={handleClearBook}>
                <BookPlus className="mr-2" /> Load New Textbook
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
