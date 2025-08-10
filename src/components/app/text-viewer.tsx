
'use client';

import { BookOpen } from 'lucide-react';
import type { ReactElement } from 'react';

interface TextViewerProps {
  text: string;
  title: string;
  fullText: string;
}

export function TextViewer({ text, title }: TextViewerProps): ReactElement {

  const content = text;
  const showWelcome = !text;

  return (
    <div className="p-8 flex-grow prose prose-lg max-w-none">
      {showWelcome ? (
         <div className="flex flex-col items-center justify-center h-full text-center">
            <BookOpen className="h-24 w-24 text-primary/30 mb-6" />
            <h1 className="text-3xl font-headline text-primary">Text loading...</h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-xl">
                Please wait while the text for the current page is extracted.
            </p>
         </div>
      ) : (
        <>
            {title && <h2 className="font-headline text-2xl text-primary">{title}</h2>}
            <div className="text-foreground leading-relaxed whitespace-pre-wrap font-body text-base">
              {content}
            </div>
        </>
      )}
    </div>
  );
}
