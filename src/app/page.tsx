
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Loader2, ArrowLeft, ArrowRight, UploadCloud } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

import { getPageCount, getPdfDocument, extractTextFromPages } from '@/lib/pdf-parser';
import { PdfViewer } from '@/components/app/pdf-viewer';
import type { FlashcardType, QuizType } from '@/types';
import { StudyToolbar } from '@/components/app/study-toolbar';
import { StudyToolsSheet } from '@/components/app/study-tools-sheet';
import { generateFlashcards } from '@/ai/flows/flashcard-flow';
import { generateQuiz } from '@/ai/flows/quiz-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';

type StudySession = {
  pdfSource: string; // This can be a local blob URL or a public URL
  pageCount: number;
};

type LoadingState = 'idle' | 'extracting' | 'generating' | 'speaking';

function ViewerScreen({ session, onExit }: { session: StudySession, onExit: () => void }) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const { toast } = useToast();

    const [loadingState, setLoadingState] = useState<LoadingState>('idle');
    const [activeTool, setActiveTool] = useState<'flashcards' | 'quiz' | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [extractedText, setExtractedText] = useState('');
    const [isPageAnalyzed, setIsPageAnalyzed] = useState(false);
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
                onExit();
            }
        };
        loadPdf();

        return () => {
            pdfDoc?.destroy();
        }
    }, [session.pdfSource, onExit, toast]);

    const handleAnalyzePage = async (): Promise<string | null> => {
        if (!pdf) return null;
        setLoadingState('extracting');
        try {
            const text = await extractTextFromPages(pdf, currentPage, currentPage);
            setExtractedText(text);
            setIsPageAnalyzed(true);
            toast({ title: "Page Analyzed", description: "You can now use the AI study tools."});
            return text;
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Text Extraction Failed", description: e.message });
            setIsPageAnalyzed(false);
            return null;
        } finally {
            setLoadingState('idle');
        }
    };

    const handleGenerateFlashcards = async () => {
        if (!extractedText) {
            toast({ variant: 'destructive', title: "No text found", description: "Please analyze the page first." });
            return;
        }
        setFlashcards([]);
        setActiveTool('flashcards');
        setIsSheetOpen(true);
        setLoadingState('generating');
        try {
            const result = await generateFlashcards(extractedText);
            setFlashcards(result);
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Flashcard Generation Failed", description: e.message });
        } finally {
            setLoadingState('idle');
        }
    }

    const handleGenerateQuiz = async () => {
        if (!extractedText) {
             toast({ variant: 'destructive', title: "No text found", description: "Please analyze the page first." });
             return;
        }
        setQuiz(null);
        setActiveTool('quiz');
        setIsSheetOpen(true);
        setLoadingState('generating');
        try {
            const result = await generateQuiz(extractedText);
            setQuiz(result);
        } catch (e: any) {
             toast({ variant: 'destructive', title: "Quiz Generation Failed", description: e.message });
        } finally {
            setLoadingState('idle');
        }
    }
    
    const handleSpeak = async () => {
        if (loadingState === 'speaking' && audioRef.current) {
            audioRef.current.pause();
            setLoadingState('idle');
            return;
        }
        
        if (!extractedText) {
             toast({ variant: 'destructive', title: "No text found", description: "Please analyze the page first." });
             return;
        }

        if (audioData && audioRef.current) {
            audioRef.current.play();
            setLoadingState('speaking');
            return;
        }

        setLoadingState('generating');
        try {
            const audioB64 = await textToSpeech(extractedText);
            setAudioData(audioB64);
        } catch(e: any) {
            toast({ variant: 'destructive', title: "Text-to-Speech Failed", description: e.message });
            setLoadingState('idle');
        }
    };

    useEffect(() => {
        if(audioData && audioRef.current) {
            audioRef.current.src = audioData;
            audioRef.current.play().catch(e => console.error("Audio play failed", e));
            setLoadingState('speaking');
        }
    }, [audioData]);

    useEffect(() => {
        const audio = audioRef.current;
        const onEnded = () => setLoadingState('idle');
        audio?.addEventListener('ended', onEnded);
        return () => {
            audio?.removeEventListener('ended', onEnded);
        }
    }, []);

    useEffect(() => {
        setExtractedText('');
        setIsPageAnalyzed(false);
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
                    <Button onClick={onExit} variant="outline" size="sm">
                       Exit Viewer
                    </Button>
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
                     <div className="w-24" />
                </header>
                <div className="flex-1 w-full flex justify-center items-start pt-4 pb-24">
                     <PdfViewer pdf={pdf} pageNumber={currentPage} />
                </div>

                <StudyToolbar 
                    isPageAnalyzed={isPageAnalyzed}
                    onAnalyze={handleAnalyzePage}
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

const WelcomeScreen = ({ onStart }: { onStart: () => void }) => {
     return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background">
            <div className="text-center mb-8">
                <h1 className="text-5xl font-bold font-headline text-primary">TextBook Ace</h1>
                <p className="text-muted-foreground text-lg mt-2">Your AI-powered study partner.</p>
            </div>
            <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle>Welcome!</CardTitle>
                    <CardDescription>Ready to start studying your textbook?</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={onStart} size="lg" className="w-full">
                        Start Studying
                    </Button>
                </CardContent>
            </Card>
        </main>
    );
}


export default function HomePage() {
  const { toast } = useToast();
  const [session, setSession] = useState<StudySession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // This function now loads the default PDF
  const loadDefaultPdf = async () => {
    setIsLoading(true);
    const pdfSource = '/sample.pdf';
    try {
        const pageCount = await getPageCount(pdfSource);
        setSession({ pdfSource, pageCount });
    } catch (e: any) {
        console.error(e);
        toast({ 
            variant: 'destructive', 
            title: 'Failed to load sample PDF', 
            description: "Please make sure 'public/sample.pdf' exists and is a valid PDF file." 
        });
        setSession(null);
    } finally {
        setIsLoading(false);
    }
  }

  const handleExit = () => {
    setSession(null);
  }

  if (isLoading) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background">
             <div className="flex flex-col items-center justify-center">
                <Loader2 className="w-10 h-10 mb-3 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Loading your textbook...</p>
             </div>
        </main>
    )
  }

  if (session) {
    return <ViewerScreen session={session} onExit={handleExit} />;
  }

  // Display a welcome screen instead of the uploader
  return <WelcomeScreen onStart={loadDefaultPdf} />;
}
