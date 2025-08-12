'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Loader2, ArrowLeft, ArrowRight, BookUp } from 'lucide-react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { uploadFile } from '@/lib/storage';
import { addTextbook, getTextbooks } from '@/lib/firestore';
import type { Textbook } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { getPageCount, extractTextFromPages, getPdfDocument } from '@/lib/pdf-parser';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { PdfLoader } from '@/components/app/pdf-loader';
import { PdfViewer } from '@/components/app/pdf-viewer';
import type { FlashcardType, QuizType } from '@/types';
import { StudyToolbar } from '@/components/app/study-toolbar';
import { StudyToolsSheet } from '@/components/app/study-tools-sheet';
import { generateFlashcards } from '@/ai/flows/flashcard-flow';
import { generateQuiz } from '@/ai/flows/quiz-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { AuthButton } from '@/components/app/auth-button';
import { BookBag } from '@/components/app/book-bag';

type StudySession = {
  pdfSource: string;
  pageCount: number;
};

type LoadingState = 'idle' | 'extracting' | 'generating' | 'speaking';

function ViewerScreen({ session, resetSession, onBackToBookBag }: { session: StudySession, resetSession: () => void, onBackToBookBag: () => void }) {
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
                // IMPORTANT: Use a CORS proxy for non-localhost URLs
                const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
                const urlToLoad = session.pdfSource.startsWith('http') ? `${proxyUrl}${session.pdfSource}` : session.pdfSource;

                pdfDoc = await getPdfDocument(urlToLoad);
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
                    <Button onClick={onBackToBookBag} variant="outline" size="sm" className="ml-4">
                        <BookUp className="mr-2 h-4 w-4" /> My Book Bag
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
                     <div className="w-40" />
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
    const [user, authLoading, authError] = useAuthState(auth);
    const [textbooks, setTextbooks] = useState<Textbook[]>([]);
    const [session, setSession] = useState<StudySession | null>(null);
    const [isUploading, setIsUploading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Fetch textbooks when user is logged in
    useEffect(() => {
        if (user) {
            getTextbooks(user.uid).then(setTextbooks).catch(err => {
                toast({ variant: 'destructive', title: 'Error fetching books', description: err.message });
            });
        } else {
            setTextbooks([]);
        }
    }, [user, toast]);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelected = async (file: File | null) => {
        if (!file || !user) return;
        setIsUploading(true);
        setError(null);
        try {
            // 1. Upload to Cloud Storage
            const downloadUrl = await uploadFile(file, `textbooks/${user.uid}`);
            
            // 2. Add entry to Firestore
            const newTextbook: Omit<Textbook, 'id'> = {
                userId: user.uid,
                title: file.name.replace('.pdf', ''),
                storagePath: `textbooks/${user.uid}/${file.name}`,
                downloadUrl,
                createdAt: Date.now(),
            };
            await addTextbook(newTextbook);

            // 3. Refresh book list
            const updatedTextbooks = await getTextbooks(user.uid);
            setTextbooks(updatedTextbooks);
            toast({ title: "Upload Successful", description: `${file.name} has been added to your book bag.`});

        } catch (e: any) {
            console.error(e);
            setError(e.message);
            toast({ variant: 'destructive', title: 'Upload Failed', description: e.message });
        } finally {
            setIsUploading(false);
        }
    };
    
    const startNewSession = async (textbook: Textbook) => {
        try {
            const pageCount = await getPageCount(textbook.downloadUrl);
            setSession({ pdfSource: textbook.downloadUrl, pageCount });
        } catch (e: any) {
            setError(e.message);
            toast({ variant: "destructive", title: "Error opening textbook", description: e.message });
        }
    }

    const resetSession = useCallback(() => {
        setSession(null);
        setError(null);
    }, []);

    if (authLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    if (!user) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background">
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold font-headline text-primary">TextBook Ace</h1>
                    <p className="text-muted-foreground text-lg mt-2">Your AI-powered study partner.</p>
                </div>
                <AuthButton user={null} />
                 {authError && <p className="mt-4 text-destructive">{authError.message}</p>}
            </main>
        );
    }

    if (session) {
        return <ViewerScreen session={session} resetSession={resetSession} onBackToBookBag={() => setSession(null)} />;
    }

    return (
        <>
            <BookBag 
                textbooks={textbooks}
                onSelectTextbook={startNewSession}
                onUploadClick={handleUploadClick}
                isLoading={isUploading}
            />
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={(e) => handleFileSelected(e.target.files ? e.target.files[0] : null)}
                className="hidden"
                accept=".pdf"
            />
             {error && (
                <Card className="fixed bottom-4 right-4 w-full max-w-sm bg-destructive/10 border-destructive/50">
                    <CardHeader>
                        <CardTitle className="text-destructive">Error</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-destructive/90">{error}</p>
                    </CardContent>
                </Card>
            )}
        </>
    );
}
