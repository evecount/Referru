'use client';

import { useState, useEffect, type ReactElement } from 'react';
import { Play, Pause, BrainCircuit, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

interface StudyControlsProps {
  selectedText: string;
  onGenerateFlashcards: () => void;
  isGenerating: boolean;
}

export function StudyControls({ selectedText, onGenerateFlashcards, isGenerating }: StudyControlsProps): ReactElement {
  const [speechState, setSpeechState] = useState<'idle' | 'speaking' | 'paused'>('idle');

  useEffect(() => {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(selectedText);

    const handleEnd = () => {
      setSpeechState('idle');
    };

    utterance.onend = handleEnd;
    utterance.onerror = handleEnd;

    // Cleanup function
    return () => {
      utterance.removeEventListener('end', handleEnd);
      utterance.removeEventListener('error', handleEnd);
      if (synth.speaking) {
        synth.cancel();
      }
    };
  }, [selectedText]);
  
  const handlePlayPause = () => {
    const synth = window.speechSynthesis;
    if (!selectedText) return;

    if (speechState === 'speaking') {
      synth.pause();
      setSpeechState('paused');
    } else if (speechState === 'paused') {
      synth.resume();
      setSpeechState('speaking');
    } else {
      synth.cancel(); // Cancel any previous speech
      const utterance = new SpeechSynthesisUtterance(selectedText);
      utterance.onstart = () => setSpeechState('speaking');
      utterance.onpause = () => setSpeechState('paused');
      utterance.onend = () => setSpeechState('idle');
      utterance.onerror = () => setSpeechState('idle');
      synth.speak(utterance);
    }
  };

  return (
    <Card className="shadow-md">
      <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-auto">
            <Label htmlFor="selected-text-preview" className="font-headline text-sm">Selected Text</Label>
            <div 
              id="selected-text-preview" 
              className="mt-1 h-12 w-full overflow-y-auto rounded-md border bg-secondary px-3 py-2 text-sm text-muted-foreground"
            >
              {selectedText || "Highlight text below to start..."}
            </div>
        </div>
        <div className="flex w-full sm:w-auto gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={handlePlayPause}
            disabled={!selectedText}
            aria-label={speechState === 'speaking' ? 'Pause' : 'Play'}
            className="w-1/2 sm:w-auto"
          >
            {speechState === 'speaking' ? <Pause /> : <Play />}
          </Button>
          <Button onClick={onGenerateFlashcards} disabled={isGenerating || !selectedText} size="lg" className="w-1/2 sm:w-auto">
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
