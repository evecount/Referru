'use client';

import { type ReactElement, useRef, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TextViewerProps {
  text: string;
  onSelectionChange: (selectedText: string) => void;
  highlightedText: string;
  speechBoundary?: number;
}

export function TextViewer({ text, onSelectionChange, highlightedText, speechBoundary }: TextViewerProps): ReactElement {
  const textRef = useRef<HTMLDivElement>(null);

  const handleSelection = (): void => {
    // We only update the selection if we are not in speech-highlighting mode
    if (!speechBoundary) {
        const selection = window.getSelection();
        if (selection) {
          onSelectionChange(selection.toString().trim());
        }
    }
  };

  const content = useMemo(() => {
    if (!highlightedText) {
      return <>{text}</>;
    }

    const startIndex = text.indexOf(highlightedText);
    if (startIndex === -1) {
      return <>{text}</>;
    }

    const preMatch = text.substring(0, startIndex);
    const postMatch = text.substring(startIndex + highlightedText.length);
    
    if (speechBoundary === undefined) {
       return (
        <>
          {preMatch}
          <mark className="bg-accent/50 selection:bg-accent/70">{highlightedText}</mark>
          {postMatch}
        </>
      );
    }
    
    // Find the end of the last word within the boundary
    const textToHighlight = highlightedText.substring(0, speechBoundary);
    const lastSpace = textToHighlight.lastIndexOf(' ');
    const boundary = lastSpace > -1 ? lastSpace : speechBoundary;

    const spokenPart = highlightedText.substring(0, boundary);
    const unspokenPart = highlightedText.substring(boundary);

    return (
      <>
        {preMatch}
        <mark className="bg-primary/50 selection:bg-accent/70 text-primary-foreground/90">{spokenPart}</mark>
        <mark className="bg-accent/50 selection:bg-accent/70">{unspokenPart}</mark>
        {postMatch}
      </>
    );
  }, [text, highlightedText, speechBoundary]);


  return (
    <Card className="w-full shadow-lg">
      <ScrollArea className="h-[60vh]">
        <CardContent className="p-6">
          <div
            ref={textRef}
            className="whitespace-pre-wrap font-body text-base leading-relaxed"
            onMouseUp={handleSelection}
            onKeyUp={handleSelection}
          >
            {content}
          </div>
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
