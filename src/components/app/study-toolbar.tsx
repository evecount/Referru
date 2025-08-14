
'use client';

import { BrainCircuit, FileQuestion, Layers, Loader2, Mic, Pause, ScanLine, BookOpen, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type LoadingState = 'idle' | 'extracting' | 'generating' | 'speaking';

interface StudyToolbarProps {
  isPageAnalyzed: boolean;
  onAnalyze: () => void;
  onSpeak: () => void;
  onFlashcards: () => void;
  onQuiz: () => void;
  onShowDepository: () => void;
  onFindConnections: () => void;
  loadingState: LoadingState;
}

export function StudyToolbar({ 
    isPageAnalyzed,
    onAnalyze,
    onSpeak,
    onFlashcards,
    onQuiz,
    onShowDepository,
    onFindConnections,
    loadingState 
}: StudyToolbarProps) {
    const isLoading = loadingState !== 'idle';
    const isAnalyzing = loadingState === 'extracting';
  
    return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
        <div className="flex items-center gap-2 p-2 bg-background/80 backdrop-blur-sm border border-border rounded-full shadow-lg">
            <TooltipProvider>
                {!isPageAnalyzed ? (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onAnalyze}
                                disabled={isLoading}
                                className="rounded-full h-12 w-12"
                            >
                                {isAnalyzing ? <Loader2 className="animate-spin text-primary" /> : <ScanLine />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Analyze Page</p>
                        </TooltipContent>
                    </Tooltip>
                ) : (
                    <>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onSpeak}
                                    disabled={isLoading && loadingState !== 'speaking'}
                                    className="rounded-full h-12 w-12"
                                >
                                {loadingState === 'speaking' ? <Pause className="text-primary" /> : <Mic />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{loadingState === 'speaking' ? 'Pause' : 'Read Aloud'}</p>
                            </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onFlashcards}
                                    disabled={isLoading}
                                    className="rounded-full h-12 w-12"
                                >
                                    <Layers />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Generate Flashcards</p>
                            </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onQuiz}
                                    disabled={isLoading}
                                    className="rounded-full h-12 w-12"
                                >
                                    <FileQuestion />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Generate Quiz</p>
                            </TooltipContent>
                        </Tooltip>

                         <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onFindConnections}
                                    disabled={isLoading}
                                    className="rounded-full h-12 w-12"
                                >
                                    <Zap />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Find Connections</p>
                            </TooltipContent>
                        </Tooltip>
                        
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onShowDepository}
                                    disabled={isLoading}
                                    className="rounded-full h-12 w-12"
                                >
                                    <BookOpen />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Flashcard Depository</p>
                            </TooltipContent>
                        </Tooltip>
                    </>
                )}
            </TooltipProvider>

            {(isLoading && !isAnalyzing && loadingState !== 'speaking') && (
                 <div className="flex items-center justify-center h-12 w-12 text-primary">
                    <Loader2 className="animate-spin" />
                 </div>
            )}
        </div>
    </div>
  );
}
