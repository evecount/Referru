'use client';

import { type ReactElement, useRef } from 'react';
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
            {text}
          </div>
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
