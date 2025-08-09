
'use client';

import { type ReactElement, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TextViewerProps {
  text: string;
  highlightText: string;
  onSelectionChange: (selectedText: string) => void;
}

export function TextViewer({ text, highlightText, onSelectionChange }: TextViewerProps): ReactElement {

  const handleSelection = (): void => {
    const selection = window.getSelection();
    if (selection) {
      const selectedStr = selection.toString().trim();
      if(selectedStr.length > 0) {
        onSelectionChange(selectedStr);
      }
    }
  };

  const content = useMemo(() => {
    if (!highlightText) {
      return <>{text}</>;
    }

    const parts = text.split(new RegExp(`(${highlightText})`, 'gi'));
    
    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === highlightText.toLowerCase() ? (
            <mark key={index} className="bg-accent/50 selection:bg-accent/70">
              {part}
            </mark>
          ) : (
            <span key={index}>{part}</span>
          )
        )}
      </>
    );
  }, [text, highlightText]);


  return (
    <Card className="w-full shadow-lg">
      <ScrollArea className="h-[60vh]">
        <CardContent className="p-6">
          <div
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
