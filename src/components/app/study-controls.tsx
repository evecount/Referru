'use client';

import { useState, useEffect, type ReactElement, useRef } from 'react';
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
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const synth = window.speechSynthesis;
    
    const handleStateChange = () => {
      if (synth.speaking) {
        if (synth.paused) {
          setSpeechState('paused');
        } else {
          setSpeechState('speaking');
        }
      } else {
        setSpeechState('idle');
      }
    };
    
    // Set up utterance when selectedText changes
    if (selectedText) {
      const utterance = new SpeechSynthesisUtterance(selectedText);
      utterance.onstart = () => setSpeechState('speaking');
      utterance.onpause = () => setSpeechState('paused');
      utterance.onresume = () => setSpeechState('speaking');
      utterance.onend = () => setSpeechState('idle');
      utterance.onerror = () => setSpeechState('idle');
      utteranceRef.current = utterance;
    } else {
      utteranceRef.current = null;
    }

    // Listen to general changes in the synthesis state
    synth.addEventListener('voiceschanged', handleStateChange);

    // Cleanup function
    return () => {
      synth.cancel();
      setSpeechState('idle');
      synth.removeEventListener('voiceschanged', handleStateChange);
      if (utteranceRef.current) {
        utteranceRef.current.onstart = null;
        utteranceRef.current.onpause = null;
        utteranceRef.current.onresume = null;
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
      }
    };
  }, [selectedText]);
  
  const handlePlayPause = () => {
    const synth = window.speechSynthesis;
    if (!selectedText || !utteranceRef.current) return;

    if (speechState === 'speaking') {
      synth.pause();
      setSpeechState('paused');
    } else if (speechState === 'paused') {
      synth.resume();
      setSpeechState('speaking');
    } else { // 'idle'
      synth.cancel(); // Cancel any previous speech
      synth.speak(utteranceRef.current);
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
