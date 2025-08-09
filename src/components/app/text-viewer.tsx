'use client';

import { type ReactElement, useRef, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TextViewerProps {
  text: string;
  onSelectionChange: (selectedText: string) => void;
  highlightUntil?: number;
  highlightAnchor?: string;
}

export function TextViewer({ text, onSelectionChange, highlightUntil, highlightAnchor }: TextViewerProps): ReactElement {
  const textRef = useRef<HTMLDivElement>(null);

  const handleSelection = (): void => {
    // We only update the selection if we are not in speech-highlighting mode
    if (!highlightUntil) {
        const selection = window.getSelection();
        if (selection) {
          onSelectionChange(selection.toString().trim());
        }
    }
  };

  const content = useMemo(() => {
    if (!highlightUntil || !highlightAnchor) {
      return <>{text}</>;
    }

    const startIndex = text.indexOf(highlightAnchor);
    if (startIndex === -1) {
      return <>{text}</>;
    }
    
    // Find the end of the last word within the boundary
    const textToHighlight = highlightAnchor.substring(0, highlightUntil);
    const lastSpace = textToHighlight.lastIndexOf(' ');
    const boundary = lastSpace > -1 ? lastSpace : highlightUntil;

    const preHighlightText = text.substring(0, startIndex);
    const highlightedText = highlightAnchor.substring(0, boundary);
    const postHighlightText = highlightAnchor.substring(boundary);
    const remainingText = text.substring(startIndex + highlightAnchor.length);

    return (
      <>
        {preHighlightText}
        <span className="bg-accent/70">{highlightedText}</span>
        {postHighlightText}
        {remainingText}
      </>
    );
  }, [text, highlightUntil, highlightAnchor]);


  return (
    <Card className="w-full shadow-lg">
      <ScrollArea className="h-[60vh]">
        <CardContent className="p-6">
          <div
            ref={textRef}
            className="whitespace-pre-wrap font-body text-base leading-relaxed selection:bg-accent/50"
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
