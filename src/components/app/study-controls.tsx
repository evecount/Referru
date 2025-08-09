'use client';

import { useState, useEffect, type ReactElement, useRef } from 'react';
import { Play, Pause, BrainCircuit, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface StudyControlsProps {
  selectedText: string;
  onGenerateFlashcards: () => void;
  isGenerating: boolean;
  onBoundary: (charIndex: number) => void;
  onEnd: () => void;
}

export function StudyControls({ selectedText, onGenerateFlashcards, isGenerating, onBoundary, onEnd }: StudyControlsProps): ReactElement {
  const [speechState, setSpeechState] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [timeLimit, setTimeLimit] = useState<number>(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // This effect runs only when selectedText changes.
    // It's responsible for creating the utterance and cleaning up.
    const synth = window.speechSynthesis;
    if (!selectedText || !synth) {
      setSpeechState('idle');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(selectedText);
    utteranceRef.current = utterance;

    const handleEnd = () => {
      setSpeechState('idle');
      onEnd();
      if (timerRef.current) clearTimeout(timerRef.current);
    };

    const handleBoundary = (event: SpeechSynthesisEvent) => {
      onBoundary(event.charIndex);
    };
    
    utterance.onend = handleEnd;
    utterance.onboundary = handleBoundary;
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      handleEnd(); // Also cleanup on error
    };

    // When the text changes, we reset the speech state and cancel any ongoing speech.
    setSpeechState('idle');
    synth.cancel();

    // Cleanup function: runs when the component unmounts or when selectedText changes again.
    return () => {
      utterance.onend = null;
      utterance.onboundary = null;
      utterance.onerror = null;
      synth.cancel();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [selectedText, onBoundary, onEnd]);


  const handlePlayPause = () => {
    const synth = window.speechSynthesis;
    if (!utteranceRef.current || !synth) return;

    if (speechState === 'speaking') {
      synth.pause();
      setSpeechState('paused');
    } else if (speechState === 'paused') {
      synth.resume();
      setSpeechState('speaking');
    } else { // 'idle'
      // When starting fresh, speak the utterance.
      synth.speak(utteranceRef.current);
      setSpeechState('speaking');

      if (timeLimit > 0) {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          synth.cancel(); // This will trigger the 'onend' event listener.
        }, timeLimit * 60 * 1000);
      }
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
        <div className="flex w-full sm:w-auto items-center gap-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-center text-muted-foreground">Time Limit</Label>
             <Select onValueChange={(value) => setTimeLimit(Number(value))} defaultValue="0">
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Time limit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">None</SelectItem>
                <SelectItem value="5">5 minutes</SelectItem>
                <SelectItem value="10">10 minutes</SelectItem>
                <SelectItem value="15">15 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            size="lg"
            onClick={handlePlayPause}
            disabled={!selectedText}
            aria-label={speechState === 'speaking' ? 'Pause' : 'Play'}
            className="self-end"
          >
            {speechState === 'speaking' ? <Pause /> : <Play />}
          </Button>
          <Button onClick={onGenerateFlashcards} disabled={isGenerating || !selectedText} size="lg" className="self-end">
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
