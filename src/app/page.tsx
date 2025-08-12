
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Loader2, ArrowLeft, ArrowRight, BookUp, PanelLeftClose, PanelLeftOpen, FileText, ChevronRight, BrainCircuit, Mic } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { getPageCount, extractTextFromPages, getPdfDocument } from '@/lib/pdf-parser';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { PdfLoader } from '@/components/app/pdf-loader';
import { PdfViewer } from '@/components/app/pdf-viewer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from '@/components/ui/scroll-area';
import { generateFlashcards } from '@/ai/flows/flashcard-flow';
import type { FlashcardType } from '@/types';
import { generateQuiz } from '@/ai/flows/quiz-flow';
import type { QuizType } from '@/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';


type StudySession = {
  pdfSource: string;
  pageCount: number;
};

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

function StudyToolsSidebar({ pdf, currentPage }: { pdf: PDFDocumentProxy | null, currentPage: number }) {
    const [isPanelOpen, setIsPanelOpen] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [extractedText, setExtractedText] = useState('');
    const [flashcards, setFlashcards] = useState<FlashcardType[]>([]);
    const [quiz, setQuiz] = useState<QuizType | null>(null);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [audioData, setAudioData] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);
    const { toast } = useToast();

    const handleExtractText = async () => {
        if (!pdf) return;
        setIsLoading(true);
        setExtractedText('');
        setFlashcards([]);
        setQuiz(null);
        setAudioData(null);

        try {
            const text = await extractTextFromPages(pdf, currentPage, currentPage);
            setExtractedText(text);
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Text Extraction Failed", description: e.message });
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGenerateFlashcards = async () => {
        if (!extractedText) return;
        setIsLoading(true);
        try {
            const result = await generateFlashcards(extractedText);
            setFlashcards(result);
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Flashcard Generation Failed", description: e.message });
        } finally {
            setIsLoading(false);
        }
    }

    const handleGenerateQuiz = async () => {
        if (!extractedText) return;
        setIsLoading(true);
        try {
            const result = await generateQuiz(extractedText);
            setQuiz(result);
        } catch (e: any) {
             toast({ variant: 'destructive', title: "Quiz Generation Failed", description: e.message });
        } finally {
            setIsLoading(false);
        }
    }

    const handleSpeak = async () => {
        if (isSpeaking) {
            audioRef.current?.pause();
            setIsSpeaking(false);
            return;
        }

        if (audioData) {
            audioRef.current?.play();
            setIsSpeaking(true);
            return;
        }

        if (!extractedText) return;
        setIsLoading(true);
        try {
            const audioB64 = await textToSpeech(extractedText);
            setAudioData(audioB64);
            setIsSpeaking(true);
        } catch(e: any) {
            toast({ variant: 'destructive', title: "Text-to-Speech Failed", description: e.message });
            setIsSpeaking(false);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if(audioData && audioRef.current) {
            audioRef.current.src = audioData;
            audioRef.current.play().catch(e => console.error("Audio play failed", e));
        }
    }, [audioData]);

    useEffect(() => {
        const audio = audioRef.current;
        const onEnded = () => setIsSpeaking(false);
        audio?.addEventListener('ended', onEnded);
        return () => {
            audio?.removeEventListener('ended', onEnded);
        }
    }, []);


    if (!isPanelOpen) {
        return (
            <div className="fixed top-1/2 right-0 -translate-y-1/2 z-20">
                <Button onClick={() => setIsPanelOpen(true)} size="icon" variant="outline" className="rounded-r-none rounded-l-lg border-r-0">
                    <PanelLeftOpen />
                </Button>
            </div>
        )
    }

    return (
        <aside className="w-full md:w-[400px] lg:w-[500px] bg-background border-l border-border flex flex-col h-full z-10 shadow-lg">
            <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-lg font-headline text-primary">Study Tools</h2>
                <Button onClick={() => setIsPanelOpen(false)} variant="ghost" size="icon">
                    <PanelLeftClose />
                </Button>
            </div>
            <div className='p-4'>
                <Button onClick={handleExtractText} disabled={isLoading || !pdf} className="w-full">
                    {isLoading && !extractedText ? <Loader2 className="animate-spin" /> : <FileText />}
                    Analyze Page {currentPage}
                </Button>
            </div>
            
            <ScrollArea className="flex-1">
                <div className="p-4">
                    {isLoading && <div className="flex justify-center items-center p-8"><Loader2 className="animate-spin" /></div>}
                    
                    {extractedText && !isLoading && (
                        <Tabs defaultValue="text">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="text">Text</TabsTrigger>
                                <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
                                <TabsTrigger value="quiz">Quiz</TabsTrigger>
                            </TabsList>
                            <TabsContent value="text" className="mt-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Extracted Text</CardTitle>
                                        <CardDescription>Text from page {currentPage}. Use this to generate study aids.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex gap-2 mb-4">
                                            <Button onClick={handleSpeak} variant="outline" size="sm" disabled={isLoading}>
                                                <Mic /> {isSpeaking ? 'Pause' : 'Read Aloud'}
                                            </Button>
                                            <Button onClick={handleGenerateFlashcards} variant="outline" size="sm" disabled={isLoading}>
                                                <BrainCircuit /> Make Flashcards
                                            </Button>
                                             <Button onClick={handleGenerateQuiz} variant="outline" size="sm" disabled={isLoading}>
                                                <BrainCircuit /> Quiz Me
                                            </Button>
                                        </div>
                                        {audioData && <audio ref={audioRef} />}
                                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{extractedText}</p>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                            <TabsContent value="flashcards" className="mt-4">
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
                                    <p className="text-center text-muted-foreground p-8">No flashcards generated yet. Click "Make Flashcards" from the Text tab.</p>
                                )}
                            </TabsContent>
                            <TabsContent value="quiz" className="mt-4">
                                {quiz ? (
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
                                     <p className="text-center text-muted-foreground p-8">No quiz generated yet. Click "Quiz Me" from the Text tab.</p>
                                )}
                            </TabsContent>
                        </Tabs>
                    )}
                </div>
            </ScrollArea>
        </aside>
    );
}


function ViewerScreen({ session, resetSession }: { session: StudySession, resetSession: () => void }) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const { toast } = useToast();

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
                <div className="flex-1 w-full flex justify-center items-start pt-4">
                     <PdfViewer pdf={pdf} pageNumber={currentPage} />
                </div>
            </main>
            <StudyToolsSidebar pdf={pdf} currentPage={currentPage}/>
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
