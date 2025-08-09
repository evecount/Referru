'use client';

import { useState, type ReactElement, useRef } from 'react';
import { Play, BrainCircuit, Loader2 } from 'lucide-react';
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
  const [timeLimit, setTimeLimit] = useState<string>("0");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handlePlay = () => {
    const synth = window.speechSynthesis;
    if (!selectedText || !synth) return;

    // Stop any speech that is currently active
    if (synth.speaking) {
      synth.cancel();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    
    // Create and speak the utterance
    const utterance = new SpeechSynthesisUtterance(selectedText);
    synth.speak(utterance);

    // Set a timeout to stop the speech if a time limit is selected
    const limit = parseInt(timeLimit, 10);
    if (limit > 0) {
      timerRef.current = setTimeout(() => {
        if (synth.speaking) {
          synth.cancel();
        }
        timerRef.current = null;
      }, limit * 60 * 1000);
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
             <Select onValueChange={setTimeLimit} defaultValue={timeLimit}>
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
            onClick={handlePlay}
            disabled={!selectedText}
            aria-label={'Play'}
            className="self-end"
          >
            <Play />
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
