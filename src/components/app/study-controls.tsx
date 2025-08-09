
'use client';

import { type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Loader2 } from 'lucide-react';

interface StudyControlsProps {
  selectedText: string;
  isGenerating: boolean;
  onGenerateFlashcards: () => void;
}

export function StudyControls({
  selectedText,
  isGenerating,
  onGenerateFlashcards,
}: StudyControlsProps): ReactElement {
  return (
    <Card className="shadow-md">
        <CardHeader>
            <CardTitle className="font-headline">Study Tools</CardTitle>
            <CardDescription>Select text from the book to enable study tools.</CardDescription>
        </CardHeader>
      <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="h-5 w-5"/>
            <span>{selectedText.length > 0 ? `${selectedText.split(' ').length} words selected` : "No text selected"}</span>
        </div>
        <Button onClick={onGenerateFlashcards} disabled={!selectedText || isGenerating}>
          {isGenerating ? <Loader2 className="animate-spin mr-2" /> : null}
          Generate Flashcards
        </Button>
      </CardContent>
    </Card>
  );
}
