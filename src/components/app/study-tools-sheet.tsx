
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, ExternalLink } from "lucide-react";
import type { FlashcardType, QuizType, PaperSuggestion, Connection } from '@/types';
import { Separator } from "../ui/separator";

interface StoredFlashcard extends FlashcardType {
  page: number;
}
interface StudyToolsSheetProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    activeTool: 'flashcards' | 'quiz' | 'depository' | 'connections' | null;
    flashcards: FlashcardType[];
    quiz: QuizType | null;
    depository: StoredFlashcard[];
    isLoading: boolean;
    paperSuggestions: PaperSuggestion[];
    connections: Connection[];
}

export function StudyToolsSheet({
    isOpen,
    setIsOpen,
    activeTool,
    flashcards,
    quiz,
    depository,
    isLoading,
    paperSuggestions,
    connections,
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
        return (
            <div>
                {flashcards.length > 0 ? (
                    <Accordion type="single" collapsible className="w-full">
                        {flashcards.map((card, index) => (
                            <AccordionItem value={`item-${index}`} key={index}>
                                <AccordionTrigger>{card.question}</AccordionTrigger>
                                <AccordionContent>{card.answer}</AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                ) : (
                    <p className="text-center text-muted-foreground pt-10">No new flashcards were generated for this page.</p>
                )}

                {paperSuggestions.length > 0 && (
                    <div className="mt-8">
                        <Separator />
                        <h3 className="text-lg font-semibold mt-6 mb-4">Further Reading Suggestions</h3>
                        <div className="space-y-4">
                            {paperSuggestions.map((paper, index) => (
                                <Card key={index}>
                                    <CardHeader>
                                        <CardTitle className="text-base flex justify-between items-start">
                                            {paper.title}
                                            {paper.url && (
                                                <a href={paper.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline ml-2">
                                                    <ExternalLink className="h-4 w-4" />
                                                </a>
                                            )}
                                        </CardTitle>
                                        <CardDescription>{paper.authors.join(', ')} ({paper.year})</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground">{paper.summary}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }
    
    if (activeTool === 'depository') {
        return depository.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
                {depository.map((card, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger>
                            <span className="flex-1 text-left">{card.question}</span>
                            <span className="text-xs text-muted-foreground font-normal ml-4">p. {card.page}</span>
                        </AccordionTrigger>
                        <AccordionContent>{card.answer}</AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        ) : (
            <p className="text-center text-muted-foreground pt-10">Your depository is empty. Generate some flashcards to get started!</p>
        );
    }

    if (activeTool === 'connections') {
      return connections.length > 0 ? (
        <div className="space-y-4">
          {connections.map((conn, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="text-base">{conn.title}</CardTitle>
                <CardDescription>Connection Suggestion</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{conn.reason}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground pt-10">
          No connections found in your library for this topic. Try adding more books!
        </p>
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
        case 'flashcards': return 'Generated Content';
        case 'quiz': return 'Generated Quiz';
        case 'depository': return 'Flashcard Depository';
        case 'connections': return 'Inter-Textbook Connections';
        default: return 'Study Tools';
    }
  }
   const getDescription = () => {
    switch(activeTool) {
        case 'flashcards': return 'Here are the flashcards and reading suggestions for the current page.';
        case 'quiz': return 'Test your knowledge with this AI-generated quiz.';
        case 'depository': return 'All flashcards you have generated for this book are stored here.';
        case 'connections': return 'The AI has found conceptual links to other books in your library.';
        default: return 'AI-generated study aids.';
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="bottom" className="h-3/4">
        <SheetHeader>
          <SheetTitle>{getTitle()}</SheetTitle>
           <SheetDescription>
            {getDescription()}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100%-4rem)] mt-4 pr-4">
            {renderContent()}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
