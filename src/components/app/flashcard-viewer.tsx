
'use client';

import { useState, type ReactElement, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import type { FlashcardType } from '@/types';

interface FlashcardViewerProps {
  flashcards: FlashcardType[];
}

export function FlashcardViewer({ flashcards }: FlashcardViewerProps): ReactElement {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const cardVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 200 : -200,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 200 : -200,
      opacity: 0,
    }),
  };

  const [direction, setDirection] = useState(0);

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentIndex(prev => (prev + newDirection + flashcards.length) % flashcards.length);
    setIsFlipped(false);
  };

  const currentCard = useMemo(() => flashcards[currentIndex], [flashcards, currentIndex]);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="relative w-full max-w-lg h-64">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
             key={currentIndex}
             custom={direction}
             variants={cardVariants}
             initial="enter"
             animate="center"
             exit="exit"
             transition={{
                x: { type: 'spring', stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
             }}
             className="absolute w-full h-full"
             style={{ perspective: '1000px' }}
          >
              <motion.div
                className="relative w-full h-full"
                onClick={() => setIsFlipped(!isFlipped)}
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.5 }}
              >
                  {/* Front of card */}
                  <Card className="absolute w-full h-full flex items-center justify-center p-6 text-center" style={{ backfaceVisibility: 'hidden' }}>
                      <CardContent className="p-0">
                          <p className="font-headline text-lg">{currentCard.question}</p>
                      </CardContent>
                  </Card>
                  {/* Back of card */}
                  <Card className="absolute w-full h-full flex items-center justify-center p-6 text-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                     <CardContent className="p-0">
                        <p className="font-body">{currentCard.answer}</p>
                    </CardContent>
                  </Card>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-4 w-full">
        <Button variant="outline" size="icon" onClick={() => paginate(-1)}>
          <ChevronLeft />
        </Button>
        <div className="text-sm text-muted-foreground font-medium">
          {currentIndex + 1} / {flashcards.length}
        </div>
        <Button variant="outline" size="icon" onClick={() => paginate(1)}>
          <ChevronRight />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setIsFlipped(!isFlipped)}>
            <RefreshCw className={`transition-transform duration-500 ${isFlipped ? 'rotate-180' : ''}`} />
        </Button>
      </div>
    </div>
  );
}
