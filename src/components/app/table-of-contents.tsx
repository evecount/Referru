
'use client';

import { type ReactElement } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { type TableOfContentsEntry } from '@/types';

interface TableOfContentsProps {
  toc: TableOfContentsEntry[];
  onItemClick: (title: string) => void;
  isOpen: boolean;
}

export function TableOfContents({ toc, onItemClick, isOpen }: TableOfContentsProps): ReactElement | null {
  if (!isOpen) {
    return null;
  }
  
  return (
    <Card className="w-full max-w-xs shadow-md shrink-0">
        <CardHeader>
            <CardTitle className="font-headline text-xl">Contents</CardTitle>
        </CardHeader>
        <ScrollArea className="h-[70vh]">
            <CardContent className="p-4 pt-0">
                <ul className="space-y-1">
                    {toc.map((item, index) => (
                        <li key={index}>
                            <Button 
                                variant="ghost" 
                                className="w-full justify-start text-left h-auto py-1"
                                style={{ paddingLeft: `${item.level * 1.5 + 0.5}rem`}}
                                onClick={() => onItemClick(item.title)}
                            >
                                {item.title}
                            </Button>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </ScrollArea>
    </Card>
  );
}

