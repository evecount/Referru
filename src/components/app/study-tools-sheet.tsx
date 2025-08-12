
'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import type { FlashcardType, QuizType } from '@/types';


interface StudyToolsSheetProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    activeTool: 'flashcards' | 'quiz' | null;
    flashcards: FlashcardType[];
    quiz: QuizType | null;
    isLoading: boolean;
}

export function StudyToolsSheet({
    isOpen,
    setIsOpen,
    activeTool,
    flashcards,
    quiz,
    isLoading
}: StudyToolsSheetProps) {

  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Generating content...</p>
            </div>
        )
    }

    if (activeTool === 'flashcards') {
        return flashcards.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
                {flashcards.map((card, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger>{card.question}</AccordionTrigger>
                        <AccordionContent>{card.answer}</AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        ) : (
            <p className="text-center text-muted-foreground pt-10">No flashcards generated for this page.</p>
        );
    }

    if (activeTool === 'quiz') {
        return quiz ? (
            <Card>
                <CardHeader>
                    <CardTitle>{quiz.title}</CardTitle>
                </CardHeader>
                <CardContent>
                {quiz.questions.map((q, i) => (
                    <div key={i} className="mb-4">
                        <p className="font-semibold">{i+1}. {q.question}</p>
                        <ul className="list-disc pl-5 mt-2 text-muted-foreground">
                            {q.options.map((opt, j) => <li key={j}>{opt}</li>)}
                        </ul>
                        <p className="text-sm text-primary mt-1">Answer: {q.answer}</p>
                    </div>
                ))}
                </CardContent>
            </Card>
        ) : (
             <p className="text-center text-muted-foreground pt-10">No quiz generated for this page.</p>
        );
    }
    return null;
  }
  
  const getTitle = () => {
    switch(activeTool) {
        case 'flashcards': return 'Generated Flashcards';
        case 'quiz': return 'Generated Quiz';
        default: return 'Study Tools';
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="bottom" className="h-3/4">
        <SheetHeader>
          <SheetTitle>{getTitle()}</SheetTitle>
           <SheetDescription>
            AI-generated study aids for the current page.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100%-4rem)] mt-4 pr-4">
            {renderContent()}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
