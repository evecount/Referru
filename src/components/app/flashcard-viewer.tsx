'use client';

import { useState, useMemo, type ReactElement } from 'react';
import { ChevronLeft, ChevronRight, Download, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Flashcard } from './flashcard';
import type { FlashcardType } from '@/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface FlashcardViewerProps {
  flashcards: FlashcardType[];
  setFlashcards: (value: FlashcardType[]) => void;
}

export function FlashcardViewer({ flashcards, setFlashcards }: FlashcardViewerProps): ReactElement {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const goToPrevious = (): void => {
    setIsFlipped(false);
    setCurrentIndex(prev => (prev === 0 ? flashcards.length - 1 : prev - 1));
  };

  const goToNext = (): void => {
    setIsFlipped(false);
    setCurrentIndex(prev => (prev === flashcards.length - 1 ? 0 : prev + 1));
  };

  const exportToCSV = (): void => {
    const csvContent = 'data:text/csv;charset=utf-8,' +
      'Question,Answer\n' +
      flashcards.map(fc => `"${fc.question.replace(/"/g, '""')}","${fc.answer.replace(/"/g, '""')}"`).join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'textbook-ace-flashcards.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const currentCard = useMemo(() => flashcards[currentIndex], [flashcards, currentIndex]);

  if (!flashcards || flashcards.length === 0) {
    return <div />;
  }

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="w-full max-w-2xl aspect-[2/1]">
        {currentCard && <Flashcard key={currentIndex} {...currentCard} isFlipped={isFlipped} setIsFlipped={setIsFlipped} />}
      </div>

      <div className="flex items-center justify-center gap-4 w-full">
        <Button variant="outline" size="icon" onClick={goToPrevious} aria-label="Previous card">
          <ChevronLeft />
        </Button>
        <p className="text-sm text-muted-foreground font-mono">
          {currentIndex + 1} / {flashcards.length}
        </p>
        <Button variant="outline" size="icon" onClick={goToNext} aria-label="Next card">
          <ChevronRight />
        </Button>
      </div>
      
      <div className="flex items-center gap-2 pt-4">
          <Button variant="secondary" onClick={exportToCSV}>
              <Download className="mr-2 h-4 w-4" />
              Export to CSV
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear Deck
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete all {flashcards.length} flashcards in your deck. This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => setFlashcards([])} className="bg-destructive hover:bg-destructive/90">
                        Yes, clear deck
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
