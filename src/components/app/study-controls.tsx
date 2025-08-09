
'use client';

import { type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Loader2, Volume2, BookOpen } from 'lucide-react';

interface StudyControlsProps {
  selectedText: string;
  isGenerating: boolean;
  isSynthesizing: boolean;
  isSummarizing: boolean;
  onGenerateFlashcards: () => void;
  onSynthesizeAudio: () => void;
  onGenerateSummary: () => void;
}

export function StudyControls({
  selectedText,
  isGenerating,
  isSynthesizing,
  isSummarizing,
  onGenerateFlashcards,
  onSynthesizeAudio,
  onGenerateSummary,
}: StudyControlsProps): ReactElement {
  const hasSelection = selectedText.length > 0;
  const anyActionInProgress = isGenerating || isSynthesizing || isSummarizing;

  return (
    <Card className="shadow-md">
        <CardHeader>
            <CardTitle className="font-headline">Study Tools</CardTitle>
            <CardDescription>Select text from the book to enable study tools or summarize chapters.</CardDescription>
        </CardHeader>
      <CardContent className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <FileText className="h-5 w-5"/>
                <span>{hasSelection ? `${selectedText.split(' ').length} words selected` : "No text selected"}</span>
            </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <Button onClick={onGenerateSummary} disabled={anyActionInProgress} className="w-full sm:w-auto">
                {isSummarizing ? <Loader2 className="animate-spin mr-2" /> : <BookOpen className="mr-2"/>}
                Summarize Chapter 1
            </Button>
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 w-full sm:w-auto">
                <Button onClick={onSynthesizeAudio} disabled={!hasSelection || anyActionInProgress} className="w-full sm:w-auto">
                    {isSynthesizing ? <Loader2 className="animate-spin mr-2" /> : <Volume2 className="mr-2"/>}
                    Read Aloud
                </Button>
                <Button onClick={onGenerateFlashcards} disabled={!hasSelection || anyActionInProgress} className="w-full sm:w-auto">
                {isGenerating ? <Loader2 className="animate-spin mr-2" /> : null}
                Generate Flashcards
                </Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
