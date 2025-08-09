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
}

export function StudyControls({ selectedText, onGenerateFlashcards, isGenerating }: StudyControlsProps): ReactElement {
  const [speechState, setSpeechState] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [timeLimit, setTimeLimit] = useState<number>(0); // in minutes, 0 for no limit

  const cleanupSpeech = () => {
    const synth = window.speechSynthesis;
    if (timerRef.current) clearTimeout(timerRef.current);
    synth.cancel();
    setSpeechState('idle');
  }

  const handlePlayPause = () => {
    const synth = window.speechSynthesis;
    if (!selectedText) return;

    if (speechState === 'speaking') {
      synth.pause();
      setSpeechState('paused');
    } else if (speechState === 'paused') {
      synth.resume();
      setSpeechState('speaking');
    } else { // 'idle'
      cleanupSpeech(); // Clean up any previous state
      const utterance = new SpeechSynthesisUtterance(selectedText);
      utteranceRef.current = utterance;
      
      utterance.onstart = () => setSpeechState('speaking');
      utterance.onpause = () => setSpeechState('paused');
      utterance.onresume = () => setSpeechState('speaking');
      utterance.onend = () => setSpeechState('idle');
      
      synth.speak(utterance);

      if (timeLimit > 0) {
        timerRef.current = setTimeout(() => {
          synth.cancel();
          setSpeechState('idle');
        }, timeLimit * 60 * 1000);
      }
    }
  };

  // Reset speech state when selected text changes
  useEffect(() => {
    cleanupSpeech();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedText]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
        cleanupSpeech();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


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
