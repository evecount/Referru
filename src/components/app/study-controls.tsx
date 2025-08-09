
'use client';

import { type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Loader2, Volume2 } from 'lucide-react';

interface StudyControlsProps {
  selectedText: string;
  isGenerating: boolean;
  isSynthesizing: boolean;
  onGenerateFlashcards: () => void;
  onSynthesizeAudio: () => void;
  hasBook: boolean;
}

export function StudyControls({
  selectedText,
  isGenerating,
  isSynthesizing,
  onGenerateFlashcards,
  onSynthesizeAudio,
  hasBook,
}: StudyControlsProps): ReactElement {
  const hasSelection = selectedText.length > 0;
  const anyActionInProgress = isGenerating || isSynthesizing;

  return (
    <Card className="shadow-md">
        <CardHeader>
            <CardTitle className="font-headline">Study Tools</CardTitle>
            <CardDescription>Generate flashcards or listen to selected text.</CardDescription>
        </CardHeader>
      <CardContent className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <FileText className="h-5 w-5"/>
                <span>{hasSelection ? `${selectedText.split(' ').length} words selected` : "Select text to get started"}</span>
            </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 w-full sm:w-auto">
            <Button onClick={onSynthesizeAudio} disabled={!hasSelection || anyActionInProgress}>
                {isSynthesizing ? <Loader2 className="animate-spin mr-2" /> : <Volume2 className="mr-2"/>}
                Read Aloud
            </Button>
            <Button onClick={onGenerateFlashcards} disabled={!hasBook || anyActionInProgress}>
            {isGenerating ? <Loader2 className="animate-spin mr-2" /> : null}
            {hasSelection ? 'Flashcards for Selection' : 'Flashcards for Document'}
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
