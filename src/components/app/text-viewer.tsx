
'use client';

import { BookOpen, Loader2 } from 'lucide-react';
import type { ReactElement } from 'react';

interface TextViewerProps {
  text: string;
  title: string;
}

export function TextViewer({ text, title }: TextViewerProps): ReactElement {

  const showWelcome = !text;

  return (
    <div className="p-8 flex-grow prose prose-lg max-w-none">
      {showWelcome ? (
         <div className="flex flex-col items-center justify-center h-full text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-6" />
            <h1 className="text-3xl font-headline text-primary">Extracting Text...</h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-xl">
                Please wait while the text for the current page is processed.
            </p>
         </div>
      ) : (
        <>
            {title && <h2 className="font-headline text-2xl text-primary">{title}</h2>}
            <div className="text-foreground leading-relaxed whitespace-pre-wrap font-body text-base">
              {text}
            </div>
        </>
      )}
    </div>
  );
}
