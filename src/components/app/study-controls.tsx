
'use client';

import { useState, type ReactElement, useRef, useCallback, useEffect } from 'react';
import { Play, Pause, Square, Loader2, BrainCircuit, Mic, BookPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { FlashcardViewer } from './flashcard-viewer';

import { generateStudySession } from '@/ai/flows/study-session-flow';
import type { FlashcardType } from '@/types';

interface StudyControlsProps {
  selectedText: string;
}

export function StudyControls({ selectedText }: StudyControlsProps): ReactElement {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sessionData, setSessionData] = useState<{ audioDataUri: string; flashcards: FlashcardType[] } | null>(null);
  const [isCardsModalOpen, setIsCardsModalOpen] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  // Reset state when selected text changes
  useEffect(() => {
    handleStop();
    setSessionData(null);
  }, [selectedText]);

  const handleStartStudySession = useCallback(async () => {
    if (!selectedText) {
      toast({ title: "No text selected", description: "Please select a section to start a study session." });
      return;
    }
    setIsGenerating(true);
    setSessionData(null);
    try {
      const result = await generateStudySession({ text: selectedText });
      setSessionData(result);
      if (result.audioDataUri && audioRef.current) {
        audioRef.current.src = result.audioDataUri;
        audioRef.current.play();
      }
    } catch (error) {
      console.error('Error generating study session:', error);
      toast({ variant: 'destructive', title: "Session Failed", description: "Could not generate the study session." });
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

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const handleShowQuiz = () => {
    if (sessionData && sessionData.flashcards.length > 0) {
      setIsCardsModalOpen(true);
    } else {
       toast({ title: "No flashcards available", description: "No quiz material was generated for this section."});
    }
  }

  const isBusy = isGenerating;

  return (
    <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm border-t z-10">
      <div className="container mx-auto p-4 flex items-center justify-center gap-4">
        {!sessionData && (
             <Button size="lg" onClick={handleStartStudySession} disabled={isBusy || !selectedText} className="w-64">
                {isGenerating ? <Loader2 className="animate-spin" /> : <BookPlus />}
                <span>{isGenerating ? 'Preparing Session...' : 'Start Study Session'}</span>
             </Button>
        )}

        {sessionData && (
          <>
            <Button size="lg" onClick={handlePlayPause} disabled={isBusy} className="w-28">
              {isPlaying ? <Pause /> : <Play />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </Button>
            <Button size="lg" variant="outline" onClick={handleShowQuiz} disabled={isBusy} className="w-48">
              <BrainCircuit />
              <span>Quiz Me</span>
            </Button>
             <audio
              ref={audioRef}
              src={sessionData.audioDataUri}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
          </>
        )}
      </div>

      <Dialog open={isCardsModalOpen} onOpenChange={setIsCardsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl text-primary flex items-center gap-2">
                <BrainCircuit /> Quiz Yourself
            </DialogTitle>
            <DialogDescription>
              Review the key concepts from the section. Click a card to flip it.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {sessionData && <FlashcardViewer flashcards={sessionData.flashcards} />}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
