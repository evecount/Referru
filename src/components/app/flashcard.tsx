'use client';

import { type ReactElement, type Dispatch, type SetStateAction } from 'react';
import { RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FlashcardProps {
  question: string;
  answer: string;
  isFlipped: boolean;
  setIsFlipped: Dispatch<SetStateAction<boolean>>;
}

export function Flashcard({ question, answer, isFlipped, setIsFlipped }: FlashcardProps): ReactElement {
  return (
    <div
      className="group w-full h-full [perspective:1000px]"
      onClick={() => setIsFlipped(!isFlipped)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') setIsFlipped(!isFlipped) }}
      aria-pressed={isFlipped}
      aria-label={`Flashcard. Question: ${question}. Click to see the answer.`}
    >
      <div
        className={cn(
          'relative w-full h-full [transform-style:preserve-3d] transition-transform duration-500',
          isFlipped && '[transform:rotateY(180deg)]'
        )}
      >
        {/* Front of the card */}
        <div className="absolute w-full h-full [backface-visibility:hidden]">
          <Card className="flex h-full flex-col items-center justify-center p-6 text-center shadow-xl bg-card">
            <CardContent className="flex flex-col items-center justify-center gap-4">
                <p className="text-muted-foreground text-sm font-headline">QUESTION</p>
                <p className="text-xl md:text-2xl font-medium">{question}</p>
            </CardContent>
            <div className="absolute bottom-4 right-4 text-muted-foreground group-hover:text-primary transition-colors">
                <RefreshCw className="h-4 w-4" />
            </div>
          </Card>
        </div>

        {/* Back of the card */}
        <div className="absolute w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <Card className="flex h-full flex-col items-center justify-center p-6 text-center shadow-xl bg-secondary">
             <CardContent className="flex flex-col items-center justify-center gap-4">
                <p className="text-muted-foreground text-sm font-headline">ANSWER</p>
                <p className="text-xl md:text-2xl font-medium text-primary">{answer}</p>
            </CardContent>
            <div className="absolute bottom-4 right-4 text-muted-foreground group-hover:text-primary transition-colors">
                <RefreshCw className="h-4 w-4" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
