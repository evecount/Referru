'use client';

import { type ReactElement, useRef, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TextViewerProps {
  text: string;
  onSelectionChange: (selectedText: string) => void;
}

export function TextViewer({ text, onSelectionChange }: TextViewerProps): ReactElement {
  const textRef = useRef<HTMLDivElement>(null);

  const handleSelection = (): void => {
    const selection = window.getSelection();
    if (selection) {
      onSelectionChange(selection.toString().trim());
    }
  };

  const highlightedText = useMemo(() => {
    const selection = typeof window !== 'undefined' ? window.getSelection()?.toString().trim() : '';
    return selection || '';
  }, [text]);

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
    
    return (
      <>
        {preMatch}
        <mark className="bg-accent/50 selection:bg-accent/70">{highlightedText}</mark>
        {postMatch}
      </>
    );
  }, [text, highlightedText]);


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
