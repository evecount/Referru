
'use client';

import { useState, type ReactElement, useRef, useCallback, useEffect } from 'react';
import { Play, Pause, Square, Loader2, BrainCircuit, Mic } from 'lucide-react';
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

import { generateFlashcards } from '@/ai/flows/flashcard-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import type { FlashcardType } from '@/types';

interface StudyControlsProps {
  selectedText: string;
}

export function StudyControls({ selectedText }: StudyControlsProps): ReactElement {
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [flashcards, setFlashcards] = useState<FlashcardType[]>([]);
  const [isCardsModalOpen, setIsCardsModalOpen] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  // Reset audio when selected text changes
  useEffect(() => {
    handleStop();
    setAudioDataUri(null);
  }, [selectedText]);

  const handleGenerateAudio = useCallback(async () => {
    if (!selectedText) {
      toast({ title: "No text selected", description: "Please select a section to generate audio." });
      return;
    }
    setIsGeneratingAudio(true);
    try {
      const uri = await textToSpeech(selectedText);
      setAudioDataUri(uri);
    } catch (error) {
      console.error('Error generating audio:', error);
      toast({ variant: 'destructive', title: "Audio Generation Failed", description: "Could not generate audio for the selected text." });
    } finally {
      setIsGeneratingAudio(false);
    }
  }, [selectedText, toast]);

  const handleGenerateFlashcards = useCallback(async () => {
    if (!selectedText) {
      toast({ title: "No text selected", description: "Please select a section to generate flashcards." });
      return;
    }
    setIsGeneratingCards(true);
    try {
      const cards = await generateFlashcards(selectedText);
      setFlashcards(cards);
      if (cards.length > 0) {
        setIsCardsModalOpen(true);
      } else {
        toast({ title: "No flashcards generated", description: "We couldn't find any key concepts to create flashcards from in this section."});
      }
    } catch (error) {
      console.error('Error generating flashcards:', error);
      toast({ variant: 'destructive', title: "Flashcard Generation Failed", description: "Could not create flashcards." });
    } finally {
      setIsGeneratingCards(false);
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
  
  // Auto-play when audio is ready
  useEffect(() => {
    if(audioDataUri && audioRef.current) {
      audioRef.current.play();
    }
  }, [audioDataUri]);


  const isBusy = isGeneratingAudio || isGeneratingCards;

  return (
    <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm border-t z-10">
      <div className="container mx-auto p-4 flex items-center justify-center gap-4">
        {audioDataUri ? (
          <>
            <Button size="lg" onClick={handlePlayPause} disabled={isBusy} className="w-28">
              {isPlaying ? <Pause /> : <Play />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </Button>
            <Button size="lg" variant="destructive" onClick={handleStop} disabled={isBusy} className="w-28">
              <Square />
              <span>Stop</span>
            </Button>
             <audio
              ref={audioRef}
              src={audioDataUri}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
          </>
        ) : (
          <Button size="lg" onClick={handleGenerateAudio} disabled={isBusy || !selectedText} className="w-48">
            {isGeneratingAudio ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Mic />
            )}
            <span>{isGeneratingAudio ? 'Generating...' : 'Read Aloud'}</span>
          </Button>
        )}

        <Button size="lg" onClick={handleGenerateFlashcards} disabled={isBusy || !selectedText} className="w-48">
          {isGeneratingCards ? (
            <Loader2 className="animate-spin" />
          ) : (
            <BrainCircuit />
          )}
          <span>{isGeneratingCards ? 'Creating...' : 'Quiz Me'}</span>
        </Button>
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
            <FlashcardViewer flashcards={flashcards} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
