
'use client';

import { BookOpen } from 'lucide-react';
import type { ReactElement } from 'react';

interface TextViewerProps {
  text: string;
  title: string;
}

// This component is not used in the PDF viewer version,
// but is kept for potential future use with text-based tools.
export function TextViewer({ text, title }: TextViewerProps): ReactElement {

  const content = text;
  const showWelcome = !text && !title;

  return (
    <div className="p-8 flex-grow prose prose-lg max-w-none">
      {showWelcome ? (
         <div className="flex flex-col items-center justify-center h-full text-center">
            <BookOpen className="h-24 w-24 text-primary/30 mb-6" />
            <h1 className="text-3xl font-headline text-primary">Welcome to your Textbook</h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-xl">
                Select a section from the Table of Contents on the left to begin your learning journey.
            </p>
         </div>
      ) : (
        <>
            {title && <h1 className="font-headline text-3xl text-primary">{title}</h1>}
            <div className="text-foreground leading-relaxed whitespace-pre-wrap font-body">
              {content ? content : "Select a section to begin reading."}
            </div>
        </>
      )}
    </div>
  );
}
