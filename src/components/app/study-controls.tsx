'use client';

import { useState, useEffect, type ReactElement, useRef, useCallback } from 'react';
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

  const cleanupSpeech = useCallback(() => {
    const synth = window.speechSynthesis;
    if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
    }
    if (utteranceRef.current) {
      utteranceRef.current.onstart = null;
      utteranceRef.current.onpause = null;
      utteranceRef.current.onresume = null;
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
    }
    synth.cancel();
    setSpeechState('idle');
  }, []);

  useEffect(() => {
    const synth = window.speechSynthesis;

    const onUtteranceEnd = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        setSpeechState('idle');
    };

    if (selectedText) {
      const utterance = new SpeechSynthesisUtterance(selectedText);
      utterance.onstart = () => setSpeechState('speaking');
      utterance.onpause = () => setSpeechState('paused');
      utterance.onresume = () => setSpeechState('speaking');
      utterance.onend = onUtteranceEnd;
      utterance.onerror = (e) => {
        console.error('Speech synthesis error:', e);
        onUtteranceEnd();
      };
      utteranceRef.current = utterance;
    } else {
      utteranceRef.current = null;
      cleanupSpeech();
    }

    return () => {
        // Stop speech when component unmounts or selectedText changes
        if(synth.speaking || synth.paused) {
            cleanupSpeech();
        }
    };
  }, [selectedText, cleanupSpeech]);
  
  const handlePlayPause = () => {
    const synth = window.speechSynthesis;
    if (!selectedText || !utteranceRef.current) return;

    if (speechState === 'speaking') {
      synth.pause();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    } else if (speechState === 'paused') {
      synth.resume();
       if (timeLimit > 0 && !timerRef.current) { // Prevent setting multiple timeouts
        const remainingTime = (timeLimit * 60 * 1000) - (performance.now() - (utteranceRef.current as any)._startTime);
        if(remainingTime > 0) {
            timerRef.current = setTimeout(() => {
                synth.cancel();
            }, remainingTime);
        }
      }
    } else { // 'idle'
      synth.cancel(); // Cancel any previous speech
      if(utteranceRef.current) {
        (utteranceRef.current as any)._startTime = performance.now();
        synth.speak(utteranceRef.current);
        if (timeLimit > 0) {
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => {
                synth.cancel();
            }, timeLimit * 60 * 1000); // convert minutes to ms
        }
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
