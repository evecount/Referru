
'use client';

import { useCallback, type ReactElement } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '../ui/card';

interface TextViewerProps {
  text: string;
  onSelectionChange: (selectedText: string) => void;
}

export function TextViewer({ text, onSelectionChange }: TextViewerProps): ReactElement {
  const handleMouseUp = useCallback(() => {
    const selection = window.getSelection();
    if (selection) {
      onSelectionChange(selection.toString().trim());
    }
  }, [onSelectionChange]);

  return (
    <Card className="h-full">
        <ScrollArea className="h-[60vh] rounded-md" onMouseUp={handleMouseUp}>
            <CardContent className="p-6">
                <p className="whitespace-pre-wrap font-body text-base leading-relaxed">
                    {text}
                </p>
            </CardContent>
        </ScrollArea>
    </Card>
  );
}
