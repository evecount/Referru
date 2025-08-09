
'use client';

import { useCallback, type ReactElement, useMemo, forwardRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '../ui/card';

interface TextViewerProps {
  text: string;
  onSelectionChange: (selectedText: string) => void;
}

export const TextViewer = forwardRef<HTMLDivElement, TextViewerProps>(
    ({ text, onSelectionChange }, ref) => {
        const handleMouseUp = useCallback(() => {
            const selection = window.getSelection();
            if (selection) {
            onSelectionChange(selection.toString().trim());
            }
        }, [onSelectionChange]);

        const textLines = useMemo(() => text.split('\n'), [text]);

        return (
            <Card className="h-full">
                <ScrollArea className="h-[60vh] rounded-md" onMouseUp={handleMouseUp} >
                    <CardContent className="p-6">
                        <div className="font-body text-base leading-relaxed" ref={ref}>
                        {textLines.map((line, index) => (
                            <p key={index} className="mb-1">{line || ' '}</p>
                        ))}
                        </div>
                    </CardContent>
                </ScrollArea>
            </Card>
        );
    }
);

TextViewer.displayName = 'TextViewer';
