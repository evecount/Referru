
'use client';

import { type ReactElement } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { type TableOfContentsEntry } from '@/types';
import { cn } from '@/lib/utils';

interface TableOfContentsProps {
  toc: TableOfContentsEntry[];
  onItemClick: (title: string) => void;
  activeTitle: string | null;
}

export function TableOfContents({ toc, onItemClick, activeTitle }: TableOfContentsProps): ReactElement {
  
  return (
    <Card className="w-full max-w-xs shadow-md shrink-0 h-full">
        <CardHeader>
            <CardTitle className="font-headline text-xl">Contents</CardTitle>
        </CardHeader>
        <ScrollArea className="h-[calc(100%-80px)]">
            <CardContent className="p-4 pt-0">
                <ul className="space-y-1">
                    {toc.map((item, index) => (
                        <li key={index}>
                            <Button 
                                variant="ghost" 
                                className={cn(
                                    "w-full justify-start text-left h-auto py-1",
                                    item.title === activeTitle && "bg-accent text-accent-foreground"
                                )}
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
