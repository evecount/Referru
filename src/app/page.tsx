
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Loader2, ArrowLeft, ArrowRight, BookUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { getPageCount, extractTextFromPages, getPdfDocument } from '@/lib/pdf-parser';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { PdfLoader } from '@/components/app/pdf-loader';
import { PdfViewer } from '@/components/app/pdf-viewer';
import type { FlashcardType, QuizType } from '@/types';
import { StudyToolbar } from '@/components/app/study-toolbar';
import { StudyToolsSheet } from '@/components/app/study-tools-sheet';
import { generateFlashcards } from '@/ai/flows/flashcard-flow';
import { generateQuiz } from '@/ai/flows/quiz-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';

type StudySession = {
  pdfSource: string;
  pageCount: number;
};

type LoadingState = 'idle' | 'extracting' | 'generating' | 'speaking';

function WelcomeScreen({ onPdfLoad, isLoading, loadingMessage, error }: { onPdfLoad: (file: File) => void, isLoading: boolean, loadingMessage: string, error: string | null }) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background">
            <div className="text-center mb-8">
                <h1 className="text-5xl font-bold font-headline text-primary">TextBook Ace</h1>
                <p className="text-muted-foreground text-lg mt-2">Your AI-powered study partner.</p>
            </div>
            <PdfLoader onPdfLoad={onPdfLoad} isLoading={isLoading} />
            {isLoading && <p className="mt-4 text-primary animate-pulse">{loadingMessage}</p>}
            {error && (
                <Card className="mt-4 w-full max-w-lg bg-destructive/10 border-destructive/50">
                    <CardHeader>
                        <CardTitle className="text-destructive">Error Processing PDF</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-destructive/90">{error}</p>
                    </CardContent>
                </Card>
            )}
        </main>
    );
}

function ViewerScreen({ session, resetSession }: { session: StudySession, resetSession: () => void }) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const { toast } = useToast();

    // Study Tools State
    const [loadingState, setLoadingState] = useState<LoadingState>('idle');
    const [activeTool, setActiveTool] = useState<'flashcards' | 'quiz' | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [extractedText, setExtractedText] = useState('');
    const [flashcards, setFlashcards] = useState<FlashcardType[]>([]);
    const [quiz, setQuiz] = useState<QuizType | null>(null);
    const [audioData, setAudioData] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);

     useEffect(() => {
        let pdfDoc: PDFDocumentProxy | null = null;
        const loadPdf = async () => {
            try {
                pdfDoc = await getPdfDocument(session.pdfSource);
                setPdf(pdfDoc);
            } catch (error: any) {
                console.error("Failed to load PDF:", error);
                toast({
                    variant: 'destructive',
                    title: 'Failed to load PDF',
                    description: error.message || 'The file may be corrupted or inaccessible.'
                });
            }
        };
        loadPdf();

        return () => {
            if (pdfDoc) {
                pdfDoc.destroy();
            }
        }
    }, [session.pdfSource, toast]);

    const handleExtractText = async (): Promise<string | null> => {
        if (!pdf) return null;
        setLoadingState('extracting');
        try {
            const text = await extractTextFromPages(pdf, currentPage, currentPage);
            setExtractedText(text);
            return text;
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Text Extraction Failed", description: e.message });
            setLoadingState('idle');
            return null;
        }
    };

    const handleGenerateFlashcards = async () => {
        setFlashcards([]);
        setActiveTool('flashcards');
        setIsSheetOpen(true);
        const text = extractedText || await handleExtractText();
        if (!text) {
             setIsSheetOpen(false);
             return;
        }
        
        setLoadingState('generating');
        try {
            const result = await generateFlashcards(text);
            setFlashcards(result);
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Flashcard Generation Failed", description: e.message });
        } finally {
            setLoadingState('idle');
        }
    }

    const handleGenerateQuiz = async () => {
        setQuiz(null);
        setActiveTool('quiz');
        setIsSheetOpen(true);
        const text = extractedText || await handleExtractText();
         if (!text) {
             setIsSheetOpen(false);
             return;
        }

        setLoadingState('generating');
        try {
            const result = await generateQuiz(text);
            setQuiz(result);
        } catch (e: any) {
             toast({ variant: 'destructive', title: "Quiz Generation Failed", description: e.message });
        } finally {
            setLoadingState('idle');
        }
    }
    
    const handleSpeak = async () => {
        // If we are currently speaking, pause.
        if (loadingState === 'speaking' && audioRef.current) {
            audioRef.current.pause();
            setLoadingState('idle');
            return;
        }

        // If we have audio data and are paused, resume.
        if (audioData && audioRef.current) {
            audioRef.current.play();
            setLoadingState('speaking');
            return;
        }

        // Otherwise, generate new audio.
        const text = extractedText || await handleExtractText();
        if(!text) return;

        setLoadingState('generating');
        try {
            const audioB64 = await textToSpeech(text);
            setAudioData(audioB64);
        } catch(e: any) {
            toast({ variant: 'destructive', title: "Text-to-Speech Failed", description: e.message });
            setLoadingState('idle');
        }
    };

    // Effect to play audio when it's generated
    useEffect(() => {
        if(audioData && audioRef.current) {
            audioRef.current.src = audioData;
            audioRef.current.play().catch(e => console.error("Audio play failed", e));
            setLoadingState('speaking');
        }
    }, [audioData]);

    // Effect to reset speaking state when audio ends
    useEffect(() => {
        const audio = audioRef.current;
        const onEnded = () => setLoadingState('idle');
        audio?.addEventListener('ended', onEnded);
        return () => {
            audio?.removeEventListener('ended', onEnded);
        }
    }, []);

    // Effect to clear extracted text when page changes
    useEffect(() => {
        setExtractedText('');
        setAudioData(null);
        if(loadingState === 'speaking' && audioRef.current) {
            audioRef.current.pause();
        }
        setLoadingState('idle');
    }, [currentPage]);


    return (
        <div className="flex h-screen bg-secondary/20">
            <main className="flex-1 overflow-auto p-4 flex flex-col items-center">
                 <header className="w-full flex items-center justify-between p-2 border-b border-border bg-background shadow-sm sticky top-0 z-20">
                    <h1 className="text-xl font-bold font-headline text-primary px-4">TextBook Ace</h1>
                    <div className="flex items-center gap-2">
                        <Button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} variant="outline" size="icon" disabled={currentPage <= 1}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm font-medium w-24 text-center">
                            Page {currentPage} / {session.pageCount}
                        </span>
                        <Button onClick={() => setCurrentPage(p => Math.min(session.pageCount, p + 1))} variant="outline" size="icon" disabled={currentPage >= session.pageCount}>
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    </div>
                    <Button onClick={resetSession} variant="outline" size="sm" className="mr-4">
                        <BookUp className="mr-2 h-4 w-4" /> New Textbook
                    </Button>
                </header>
                <div className="flex-1 w-full flex justify-center items-start pt-4 pb-24">
                     <PdfViewer pdf={pdf} pageNumber={currentPage} />
                </div>

                <StudyToolbar 
                    onSpeak={handleSpeak}
                    onFlashcards={handleGenerateFlashcards}
                    onQuiz={handleGenerateQuiz}
                    loadingState={loadingState}
                />
                 {audioData && <audio ref={audioRef} />}
            </main>
            
            <StudyToolsSheet
                isOpen={isSheetOpen}
                setIsOpen={setIsSheetOpen}
                activeTool={activeTool}
                flashcards={flashcards}
                quiz={quiz}
                isLoading={loadingState === 'generating'}
            />
        </div>
    );
}


export default function StudyPage() {
    const { toast } = useToast();
    const [session, setSession] = useLocalStorage<StudySession | null>('studySession', null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const startNewSession = async (pdfFile: File) => {
        setIsLoading(true);
        setError(null);
        setSession(null);
        setLoadingMessage('Analyzing your textbook...');

        try {
            const sourceUrl = URL.createObjectURL(pdfFile);
            const pageCount = await getPageCount(sourceUrl);
            if (pageCount === 0) throw new Error("Could not read the PDF. It might be empty or corrupted.");

            const newSession: StudySession = { pdfSource: sourceUrl, pageCount };
            setSession(newSession);
        } catch (e: any) {
            console.error(e);
            const errorMessage = e.message || 'An unknown error occurred.';
            setError(errorMessage);
            toast({ variant: "destructive", title: "Error Processing PDF", description: errorMessage });
            setSession(null);
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    const resetSession = useCallback(() => {
        if (session && session.pdfSource.startsWith('blob:')) {
            URL.revokeObjectURL(session.pdfSource);
        }
        setSession(null);
        setError(null);
    }, [session, setSession]);
  
    if (!session) {
        return (
            <WelcomeScreen 
                onPdfLoad={startNewSession} 
                isLoading={isLoading}
                loadingMessage={loadingMessage}
                error={error}
            />
        );
    }

    return <ViewerScreen session={session} resetSession={resetSession} />;
}
