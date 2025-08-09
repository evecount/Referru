
'use client';

import { useState, type ReactElement, useCallback, useEffect, useRef } from 'react';
import { Loader2, AlertCircle, BookPlus, Play, Pause, Rewind, FastForward, PanelLeft, Menu, ArrowLeft, ArrowRight } from 'lucide-react';
import { Header } from '@/components/app/header';
import { useToast } from '@/hooks/use-toast';
import { extractTextFromPDF } from '@/lib/pdf-parser';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { generateFlashcards, type GenerateFlashcardsOutput } from '@/ai/flows/flashcard-flow';
import { extractTableOfContents, type ExtractTocOutput } from '@/ai/flows/extract-toc-flow';
import type { TableOfContentsEntry } from '@/types';
import { TextViewer } from '@/components/app/text-viewer';
import { StudyControls } from '@/components/app/study-controls';
import { FlashcardViewer } from '@/components/app/flashcard-viewer';
import { TableOfContents } from '@/components/app/table-of-contents';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { sliceTextByToC } from '@/lib/text-slicer';

// We can use a reference to the pre-uploaded textbook.
// In a real app, you might use a file from a public URL or a file management service.
const PRELOADED_TEXTBOOK_PATH = '/home/user/studio/docs/quantum-computation-and-quantum-information-nielsen-chuang (2).pdf';


export default function Home(): ReactElement {
  const [bookText, setBookText] = useLocalStorage<string>('bookText', '');
  const [isLoadingText, setIsLoadingText] = useState<boolean>(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [error, setError] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  // Audio state
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [audioUrl, setAudioUrl] = useLocalStorage<string | null>('audioUrl', null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [lastPlaybackTime, setLastPlaybackTime] = useLocalStorage<number>('lastPlaybackTime', 0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Study state
  const [selectedText, setSelectedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [flashcards, setFlashcards] = useState<GenerateFlashcardsOutput | null>(null);

  // ToC State
  const [tableOfContents, setTableOfContents] = useLocalStorage<ExtractTocOutput | null>('tableOfContents', null);
  const [isTocOpen, setIsTocOpen] = useState(true);
  const [isTocSheetOpen, setIsTocSheetOpen] = useState(false);
  const textViewerRef = useRef<HTMLDivElement>(null);

  // Section navigation state
  const [currentSectionIndex, setCurrentSectionIndex] = useLocalStorage<number | null>('currentSectionIndex', null);
  const [currentSectionText, setCurrentSectionText] = useState('');

  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  // Set isClient to true only on the client-side
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Close static sidebar on mobile
  useEffect(() => {
    if (isMobile) {
      setIsTocOpen(false);
    }
  }, [isMobile]);

  const handlePdfLoad = useCallback(async (source: File | string): Promise<void> => {
    if (isLoadingText) return;
    setIsLoadingText(true);
    setError('');
    setLoadingStatus('Reading your textbook...');
    
    // Clear previous state, but keep text for better UX
    setAudioUrl(null);
    setFlashcards(null);
    setSelectedText('');
    setTableOfContents(null);
    setCurrentSectionIndex(null);

    try {
      const extractedText = await extractTextFromPDF(source);
      setBookText(extractedText);
      
      setLoadingStatus('Extracting Table of Contents...');
      const tocResult = await extractTableOfContents({ text: extractedText.substring(0, 20000) });
      if (tocResult && tocResult.tableOfContents && tocResult.tableOfContents.length > 0) {
        setTableOfContents(tocResult);
      } else {
        throw new Error('AI failed to extract a valid table of contents.');
      }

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
      setLoadingStatus('');
    }
  }, [setBookText, setAudioUrl, toast, setTableOfContents, isLoadingText, setCurrentSectionIndex]);
  
  // Effect to load the preloaded textbook if no book is currently loaded
  useEffect(() => {
    if (isClient && !bookText && !isLoadingText) { 
        handlePdfLoad(PRELOADED_TEXTBOOK_PATH);
    }
  }, [isClient, bookText, isLoadingText, handlePdfLoad]);

  // Effect to update section text when index changes
  useEffect(() => {
    if (bookText && tableOfContents && currentSectionIndex !== null) {
      const tocEntries = tableOfContents.tableOfContents;
      const sectionContent = sliceTextByToC(bookText, tocEntries, currentSectionIndex);
      setCurrentSectionText(sectionContent);
      // Reset study tools when section changes
      setSelectedText('');
      setFlashcards(null);
      setAudioUrl(null);
    } else {
      setCurrentSectionText('');
    }
  }, [bookText, tableOfContents, currentSectionIndex, setAudioUrl]);


  // Effect to seek to the last playback time when audio is ready
  useEffect(() => {
    if (audioUrl && audioRef.current) {
        audioRef.current.oncanplay = () => {
            if (lastPlaybackTime > 0 && audioRef.current) {
                audioRef.current.currentTime = lastPlaybackTime;
            }
        };
    }
  }, [audioUrl, lastPlaybackTime]);


  const handleClearBook = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setBookText('');
    setAudioUrl(null);
    setIsPlaying(false);
    setPlaybackProgress(0);
    setLastPlaybackTime(0);
    setSelectedText('');
    setFlashcards(null);
    setTableOfContents(null);
    setCurrentSectionIndex(null);
    window.localStorage.removeItem('bookText');
    window.localStorage.removeItem('audioUrl');
    window.localStorage.removeItem('lastPlaybackTime');
    window.localStorage.removeItem('tableOfContents');
    window.localStorage.removeItem('currentSectionIndex');
  }, [setBookText, setAudioUrl, setLastPlaybackTime, setTableOfContents, setCurrentSectionIndex]);

  const handleSynthesizeAudio = useCallback(async () => {
    if (!selectedText) return;
    setIsSynthesizing(true);
    setError('');
    setAudioUrl(null); 
    try {
      const { media } = await textToSpeech(selectedText);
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
  }, [selectedText, toast, setAudioUrl]);

  // Effect to auto-play synthesized audio
  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play();
    }
  }, [audioUrl]);

  const handleSelectionChange = useCallback((text: string) => {
    setSelectedText(text);
  }, []);

  const handleGenerateFlashcards = useCallback(async () => {
    const textToUse = selectedText || currentSectionText;
    if (!textToUse) return;
    
    setIsGenerating(true);
    setFlashcards(null);
    setError('');
    try {
      const generatedContent = await generateFlashcards({ text: textToUse });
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
  }, [selectedText, currentSectionText, toast]);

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
      setLastPlaybackTime(audioRef.current.currentTime);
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

  const handleTocItemClick = useCallback((title: string) => {
    if (!tableOfContents) return;
    const index = tableOfContents.tableOfContents.findIndex(item => item.title === title);
    if (index !== -1) {
      setCurrentSectionIndex(index);
      setIsTocSheetOpen(false); // Close mobile sheet on click
    }
  }, [tableOfContents, setCurrentSectionIndex]);

  const handleNavigateSection = (direction: 'next' | 'prev') => {
    if (currentSectionIndex === null || !tableOfContents) return;
    const tocLength = tableOfContents.tableOfContents.length;
    let newIndex;
    if (direction === 'next') {
        newIndex = Math.min(tocLength - 1, currentSectionIndex + 1);
    } else {
        newIndex = Math.max(0, currentSectionIndex - 1);
    }
    setCurrentSectionIndex(newIndex);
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
  
  const showLoadingIndicator = isLoadingText || (isClient && !bookText);
  const tocComponent = tableOfContents && tableOfContents.tableOfContents.length > 0 ? (
     <TableOfContents 
        toc={tableOfContents.tableOfContents}
        onItemClick={handleTocItemClick}
        activeIndex={currentSectionIndex}
      />
  ) : null;
  const hasToc = tableOfContents && tableOfContents.tableOfContents.length > 0;
  const isStudying = currentSectionIndex !== null;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-8 flex-grow w-full max-w-7xl flex flex-col items-center gap-8">
        {showLoadingIndicator && (
           <div className="flex flex-col items-center gap-4 pt-16 text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-headline text-lg">{loadingStatus || 'Loading your textbook...'}</p>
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
            <div className="flex gap-6">
               {!isMobile && isTocOpen && (
                 <div className="w-full max-w-xs shrink-0">
                  {tocComponent ? tocComponent : (
                    <Card className="w-full max-w-xs shadow-md shrink-0 h-full">
                        <CardContent className="p-6 flex items-center justify-center h-full">
                          <p className="text-muted-foreground text-center">No table of contents found.</p>
                        </CardContent>
                    </Card>
                  )}
                 </div>
                )}
              <div className="flex-grow w-full flex flex-col gap-6">
                  <div className="flex items-center gap-2">
                     {isMobile ? (
                       <Sheet open={isTocSheetOpen} onOpenChange={setIsTocSheetOpen}>
                         <SheetTrigger asChild>
                           <Button variant="outline" size="icon" disabled={!tocComponent}>
                             <Menu className="h-5 w-5" />
                           </Button>
                         </SheetTrigger>
                         <SheetContent side="left" className="p-0">
                           {tocComponent ? tocComponent : (
                                <Card className="w-full h-full shadow-none border-0">
                                    <CardContent className="p-6 flex items-center justify-center h-full">
                                    <p className="text-muted-foreground text-center">No table of contents found.</p>
                                    </CardContent>
                                </Card>
                            )}
                         </SheetContent>
                       </Sheet>
                     ) : (
                       <Button variant="outline" size="icon" onClick={() => setIsTocOpen(!isTocOpen)} disabled={!tocComponent}>
                           <PanelLeft className="h-5 w-5" />
                       </Button>
                     )}
                     <p className="font-headline text-2xl text-primary">
                      {isStudying && tableOfContents ? tableOfContents.tableOfContents[currentSectionIndex!].title : "Textbook Content"}
                     </p>
                  </div>
                
                 {!isStudying && hasToc && (
                  <Card className="text-center">
                    <CardContent className="p-8 flex flex-col items-center gap-4">
                      <h2 className="text-2xl font-headline">Ready to learn?</h2>
                      <p className="text-muted-foreground max-w-md">Your textbook is loaded and the table of contents is ready. Click the button below to start with the first section.</p>
                      <Button size="lg" onClick={() => setCurrentSectionIndex(0)}>Start Learning</Button>
                    </CardContent>
                  </Card>
                 )}

                {isStudying && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-4">
                      <TextViewer ref={textViewerRef} text={currentSectionText} onSelectionChange={handleSelectionChange} />
                      <div className="flex justify-between items-center">
                          <Button 
                            variant="outline" 
                            onClick={() => handleNavigateSection('prev')}
                            disabled={currentSectionIndex === 0}
                           >
                            <ArrowLeft className="mr-2" />
                            Previous Section
                          </Button>
                          <Button 
                            onClick={() => handleNavigateSection('next')}
                             disabled={currentSectionIndex === tableOfContents!.tableOfContents.length - 1}
                          >
                            Next Section
                            <ArrowRight className="ml-2" />
                          </Button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-4">
                      <p className="font-headline text-2xl text-primary">Study Zone</p>
                      <StudyControls
                        selectedText={selectedText || currentSectionText}
                        onGenerateFlashcards={handleGenerateFlashcards}
                        onSynthesizeAudio={handleSynthesizeAudio}
                        isGenerating={isGenerating}
                        isSynthesizing={isSynthesizing}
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
                      {isSynthesizing && (
                          <div className="flex flex-col items-center gap-4 pt-8 text-muted-foreground">
                              <Loader2 className="h-8 w-8 animate-spin text-primary" />
                              <p className="font-headline text-lg">Generating audio...</p>
                          </div>
                      )}
                    </div>
                  </div>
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

    