
'use client';

import { type ReactElement, useRef, useEffect, useState } from 'react';
import { Play, BrainCircuit, Loader2, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

interface StudyControlsProps {
  selectedText: string;
  onGenerateFlashcards: () => void;
  isGenerating: boolean;
  onPlay: (text: string) => void;
}

export function StudyControls({ selectedText, onGenerateFlashcards, isGenerating, onPlay }: StudyControlsProps): ReactElement {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const synth = window.speechSynthesis;
    // Stop speaking if text selection is cleared
    if (!selectedText && synth.speaking) {
        synth.cancel();
    }
  }, [selectedText]);

  useEffect(() => {
    const synth = window.speechSynthesis;
    
    const handleEnd = () => {
      setIsPlaying(false);
      onPlay(''); // Clear highlight when done
    };
    
    // Function to handle voices changing
    const populateVoices = () => {
        // Voices might not be loaded initially.
        if (utteranceRef.current) {
            const voices = synth.getVoices();
            // You could add logic here to select a specific voice if desired
            utteranceRef.current.voice = voices[0] || null;
        }
    };

    synth.addEventListener('voiceschanged', populateVoices);
    
    // Set up a new utterance when the selected text changes.
    if (selectedText) {
      const newUtterance = new SpeechSynthesisUtterance(selectedText);
      newUtterance.onend = handleEnd;
      utteranceRef.current = newUtterance;
      populateVoices(); // Try to set voice immediately
    } else {
      utteranceRef.current = null;
    }

    // Cleanup: remove listeners and cancel speech when the component unmounts
    return () => {
      synth.removeEventListener('voiceschanged', populateVoices);
      if (synth.speaking) {
        synth.cancel();
      }
    };
  }, [selectedText, onPlay]);

  const handlePlayPause = () => {
    const synth = window.speechSynthesis;
    if (!selectedText || !utteranceRef.current) return;
    
    if (synth.speaking) {
        // If speaking, either pause or stop completely
        if(isPlaying) {
             synth.pause();
             setIsPlaying(false);
        } else {
             // This case handles resuming from a paused state
             synth.resume();
             setIsPlaying(true);
        }
    } else {
      // If not speaking, start
      onPlay(selectedText);
      synth.speak(utteranceRef.current);
      setIsPlaying(true);
    }
  };

  return (
    <Card className="shadow-md flex-grow">
      <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-auto flex-grow">
            <Label htmlFor="selected-text-preview" className="font-headline text-sm">Selected Text</Label>
            <div
              id="selected-text-preview"
              className="mt-1 h-12 w-full overflow-y-auto rounded-md border bg-secondary px-3 py-2 text-sm text-muted-foreground"
            >
              {selectedText || "Highlight text below to start..."}
            </div>
        </div>
        <div className="flex w-full sm:w-auto items-center gap-2 self-end">
          <Button
            variant="outline"
            size="lg"
            onClick={handlePlayPause}
            disabled={!selectedText}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause /> : <Play />}
          </Button>
          <Button onClick={onGenerateFlashcards} disabled={isGenerating || !selectedText} size="lg">
            {isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BrainCircuit className="mr-2" />
            )}
            Generate
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
