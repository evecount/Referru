
'use client';

import { useState, type ReactElement, useCallback, useEffect } from 'react';
import { Loader2, AlertCircle, BookPlus } from 'lucide-react';
import { Header } from '@/components/app/header';
import { PdfLoader } from '@/components/app/pdf-loader';
import { TextViewer } from '@/components/app/text-viewer';
import { StudyControls } from '@/components/app/study-controls';
import { FlashcardViewer } from '@/components/app/flashcard-viewer';
import { useToast } from '@/hooks/use-toast';
import { extractTextFromPDF } from '@/lib/pdf-parser';
import { createFlashcardsAction } from './actions';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { FlashcardType } from '@/types';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';

export default function Home(): ReactElement {
  const [bookText, setBookText] = useLocalStorage<string>('bookText', '');
  const [selectedText, setSelectedText] = useState<string>('');
  const [isLoadingText, setIsLoadingText] = useState<boolean>(false);
  const [isLoadingFlashcards, setIsLoadingFlashcards] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [flashcards, setFlashcards] = useLocalStorage<FlashcardType[]>('flashcards', []);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  const { toast } = useToast();

  const handlePdfLoad = async (source: File | string): Promise<void> => {
    setIsLoadingText(true);
    setError('');
    setBookText('');
    setSelectedText('');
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

  const handleGenerateFlashcards = async (): Promise<void> => {
    if (!selectedText.trim()) {
      toast({
        variant: 'destructive',
        title: 'No text selected',
        description: 'Please highlight a portion of the text to generate flashcards.',
      });
      return;
    }
    setIsLoadingFlashcards(true);
    const result = await createFlashcardsAction(selectedText);

    if ('error' in result) {
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: result.error,
      });
    } else {
      setFlashcards(prev => [...result.reverse(), ...prev]);
      toast({
        title: 'Success!',
        description: 'New flashcards have been added to your deck.',
      });
    }
    setIsLoadingFlashcards(false);
  };
  
  const handleSelectionChange = useCallback((selection: string) => {
    setSelectedText(selection);
  }, []);
  
  const handleClearBook = () => {
    setBookText('');
    setFlashcards([]);
    setSelectedText('');
  }

  const handlePlay = useCallback((text: string) => {
    if (!text) return;
    const synth = window.speechSynthesis;
    if (synth.speaking) {
      synth.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(text);
    synth.speak(utterance);
  }, []);

  if (!isClient) {
    // Render a loading state or null on the server to prevent hydration mismatch
    return null;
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
            <AlertTitle>Error Loading PDF</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {bookText && (
          <div className="w-full flex flex-col gap-8">
            <div className="flex justify-between items-start gap-4">
              <StudyControls
                selectedText={selectedText}
                onGenerateFlashcards={handleGenerateFlashcards}
                isGenerating={isLoadingFlashcards}
                onPlay={handlePlay}
              />
               <Button variant="outline" onClick={handleClearBook} className="mt-6">
                <BookPlus className="mr-2" /> Load New Textbook
              </Button>
            </div>
            <TextViewer 
              text={bookText} 
              highlightText={selectedText}
              onSelectionChange={handleSelectionChange}
            />
          </div>
        )}

        {flashcards.length > 0 && bookText && (
          <div className="w-full flex flex-col gap-6">
            <div className="relative">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center">
                    <span className="bg-background px-3 font-headline text-2xl font-medium text-primary">Your Flashcards</span>
                </div>
            </div>
            <FlashcardViewer flashcards={flashcards} setFlashcards={setFlashcards} />
          </div>
        )}
      </main>
    </div>
  );
}
