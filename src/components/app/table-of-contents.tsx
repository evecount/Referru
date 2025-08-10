
'use client';

import { type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { TableOfContentsEntry } from '@/types';

interface TableOfContentsProps {
  entries: TableOfContentsEntry[];
  onSectionSelect: (title: string) => void;
  activeSectionTitle?: string;
}

export function TableOfContents({ entries, onSectionSelect, activeSectionTitle }: TableOfContentsProps): ReactElement {
  
  if (!entries || entries.length === 0) {
    return <div className="p-4 text-sm text-muted-foreground">No content to display.</div>;
  }

  return (
    <nav className="p-4">
      <ul>
        {entries.map((entry, index) => (
          <li key={`${entry.title}-${index}`} style={{ marginLeft: `${(entry.level - 1) * 1}rem` }}>
            <Button
              variant="ghost"
              onClick={() => onSectionSelect(entry.title)}
              className={cn(
                "w-full justify-start text-left h-auto py-2 px-3 whitespace-normal",
                entry.level === 1 ? "font-semibold" : "font-normal",
                activeSectionTitle === entry.title ? "bg-accent text-accent-foreground" : ""
              )}
            >
              {entry.title}
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
