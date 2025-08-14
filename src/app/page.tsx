
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Loader2, ArrowLeft, ArrowRight, Book, Library, LogIn, LogOut } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { type User, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/firebase';
import { saveFlashcardsForUser, getFlashcardsForUser, getBooksForUser } from '@/lib/firestore';

import { getPageCount, getPdfDocument } from '@/lib/pdf-parser';
import { PdfViewer } from '@/components/app/pdf-viewer';
import type { FlashcardType, QuizType, StoredFlashcard, Textbook, PaperSuggestion } from '@/types';
import { StudyToolbar } from '@/components/app/study-toolbar';
import { StudyToolsSheet } from '@/components/app/study-tools-sheet';
import { generateQuiz } from '@/ai/flows/quiz-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { extractTextFromPages } from '@/lib/pdf-parser';
import { generateFlashcardsFromPage } from '@/ai/flows/visual-flashcard-flow';
import { BookUploader } from '@/components/app/book-uploader';
import { summarizePage } from '@/ai/flows/summarize-pages-flow';
import { suggestPapers } from '@/ai/flows/suggest-papers-flow';
import { useLocalStorage } from '@/hooks/use-local-storage';


type StudySession = {
  pdfSource: string;
  pageCount: number;
  title: string;
  bookId: string;
};

type LoadingState = 'idle' | 'extracting' | 'generating' | 'speaking';

// Split text into chunks that are safe for the TTS API
const createTextChunks = (text: string, chunkSize = 4500): string[] => {
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += chunkSize) {
        chunks.push(text.substring(i, i + chunkSize));
    }
    return chunks;
}

function ViewerScreen({ session, onExit, user }: { session: StudySession, onExit: () => void, user: User }) {
    
    const [bookmarks, setBookmarks] = useLocalStorage<{[bookId: string]: number}>('studygrid-bookmarks', {});

    const [currentPage, setCurrentPage] = useState<number>(() => bookmarks[session.bookId] || 1);
    
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const { toast } = useToast();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    
    const [flashcardDepository, setFlashcardDepository] = useState<StoredFlashcard[]>([]);

    const [loadingState, setLoadingState] = useState<LoadingState>('idle');
    const [activeTool, setActiveTool] = useState<'flashcards' | 'quiz' | 'depository' | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [extractedText, setExtractedText] = useState('');
    const [pageSummary, setPageSummary] = useState('');
    const [isPageAnalyzed, setIsPageAnalyzed] = useState(false);
    const [flashcards, setFlashcards] = useState<FlashcardType[]>([]);
    const [quiz, setQuiz] = useState<QuizType | null>(null);
    const [paperSuggestions, setPaperSuggestions] = useState<PaperSuggestion[]>([]);
    
    const audioRef = useRef<HTMLAudioElement>(null);
    const audioQueueRef = useRef<string[]>([]);
    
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
        
        // Load existing flashcards from Firestore when component mounts
        if (user) {
            getFlashcardsForUser(user.uid, session.bookId).then(setFlashcardDepository);
        }

        return () => {
            pdfDoc?.destroy();
        }
    }, [session.pdfSource, session.bookId, onExit, toast, user]);

    useEffect(() => {
        setBookmarks(prev => ({...prev, [session.bookId]: currentPage}));
    }, [currentPage, session.bookId, setBookmarks]);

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
    
    const handleSummarizePage = async () => {
        let textToSummarize = extractedText;
        if (!textToSummarize) {
            const analyzedText = await handleAnalyzePage();
             if (!analyzedText) return null;
             textToSummarize = analyzedText;
        }
        
        try {
            const summary = await summarizePage(textToSummarize);
            setPageSummary(summary);
            return summary;
        } catch(e: any) {
             toast({ variant: 'destructive', title: "Summarization Failed", description: e.message });
             return null;
        }
    }

    const handleGenerateFlashcards = async () => {
        if (!user) {
             toast({ variant: 'destructive', title: "Sign in required", description: "You must be signed in to save flashcards." });
             return;
        }
        if (!canvasRef.current) return;

        setFlashcards([]);
        setPaperSuggestions([]);
        setActiveTool('flashcards');
        setIsSheetOpen(true);
        setLoadingState('generating');

        try {
            const summary = await handleSummarizePage();
            if (!summary) {
                toast({ variant: 'destructive', title: "Action Failed", description: "Could not analyze the page to generate content." });
                setIsSheetOpen(false);
                return;
            }
            
            const imageDataUri = canvasRef.current!.toDataURL('image/png');

            // Run both flows in parallel
            const [flashcardResult, paperResult] = await Promise.all([
                generateFlashcardsFromPage({ text: extractedText, imageDataUri }),
                suggestPapers(summary)
            ]);

            setFlashcards(flashcardResult);
            setPaperSuggestions(paperResult);

            if (flashcardResult.length > 0) {
                 const newStoredFlashcards = flashcardResult.map(fc => ({ ...fc, page: currentPage }));
                 await saveFlashcardsForUser(user.uid, session.bookId, newStoredFlashcards);
                 
                 const updatedDepository = await getFlashcardsForUser(user.uid, session.bookId);
                 setFlashcardDepository(updatedDepository);
                 toast({ title: "Flashcards Saved!", description: `${flashcardResult.length} new flashcards have been saved to your cloud depository.` });
            }

        } catch (e: any) {
            toast({ variant: 'destructive', title: "Content Generation Failed", description: e.message });
        } finally {
            setLoadingState('idle');
        }
    }

    const handleGenerateQuiz = async () => {
        if (!extractedText) {
             const analyzedText = await handleAnalyzePage();
             if (!analyzedText) return;
             setExtractedText(analyzedText);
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

    const handleShowDepository = () => {
        setActiveTool('depository');
        setIsSheetOpen(true);
    }
    
    const playNextInQueue = useCallback(() => {
        if (audioQueueRef.current.length > 0 && audioRef.current) {
            const nextSrc = audioQueueRef.current.shift();
            if (nextSrc) {
                audioRef.current.src = nextSrc;
                audioRef.current.play().catch(e => {
                    console.error("Audio play failed", e);
                    setLoadingState('idle');
                });
            }
        } else {
            setLoadingState('idle');
        }
    }, []);

    const handleSpeak = async () => {
        const audio = audioRef.current;
        if (!audio) return;
    
        if (loadingState === 'speaking') {
            audio.pause();
            audioQueueRef.current = []; // Clear queue on pause
            setLoadingState('idle');
            return;
        }
    
        let textToSpeak = extractedText;
        if (!textToSpeak) {
            const analyzedText = await handleAnalyzePage();
             if (!analyzedText) return;
             textToSpeak = analyzedText;
        }
    
        setLoadingState('generating');
        try {
            const chunks = createTextChunks(textToSpeak);
            const audioPromises = chunks.map(chunk => textToSpeech(chunk));

            // Generate first chunk and play immediately
            const firstAudioSrc = await audioPromises.shift();
            if (firstAudioSrc) {
                audioQueueRef.current = []; // Clear previous queue
                audio.src = firstAudioSrc;
                setLoadingState('speaking');
                audio.play().catch(e => console.error("Audio play failed", e));
                
                // Pre-fetch subsequent chunks
                for (const promise of audioPromises) {
                    promise.then(src => {
                         if (src) audioQueueRef.current.push(src);
                    });
                }
            } else {
                 setLoadingState('idle');
            }
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Text-to-Speech Failed", description: e.message });
            setLoadingState('idle');
        }
    };
    
    useEffect(() => {
        const audio = audioRef.current;
        const handleAudioEnd = () => {
            playNextInQueue();
        };

        audio?.addEventListener('ended', handleAudioEnd);
        return () => {
            audio?.removeEventListener('ended', handleAudioEnd);
        }
    }, [playNextInQueue]);


    useEffect(() => {
        // Reset state when the page changes
        setExtractedText('');
        setPageSummary('');
        setIsPageAnalyzed(false);

        if(audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = '';
        }
        audioQueueRef.current = [];
        setLoadingState('idle');

    }, [currentPage]);


    return (
        <div className="flex h-screen bg-secondary/20">
            <main className="flex-1 overflow-auto p-4 flex flex-col items-center">
                 <header className="w-full flex items-center justify-between p-2 border-b border-border bg-background shadow-sm sticky top-0 z-20">
                    <Button onClick={onExit} variant="outline" size="sm">
                       <ArrowLeft className="mr-2" />
                       Back to Library
                    </Button>
                     <div className="flex flex-col items-center">
                        <h1 className="text-md font-bold truncate max-w-md">{session.title}</h1>
                        <span className="text-sm font-medium w-28 text-center">
                            Page {currentPage} / {session.pageCount}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} variant="outline" size="icon" disabled={currentPage <= 1}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <Button onClick={() => setCurrentPage(p => Math.min(session.pageCount, p + 1))} variant="outline" size="icon" disabled={currentPage >= session.pageCount}>
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    </div>
                </header>
                <div className="flex-1 w-full flex justify-center items-start pt-4 pb-24">
                     <PdfViewer ref={canvasRef} pdf={pdf} pageNumber={currentPage} />
                </div>

                <StudyToolbar 
                    isPageAnalyzed={isPageAnalyzed}
                    onAnalyze={handleAnalyzePage}
                    onSpeak={handleSpeak}
                    onFlashcards={handleGenerateFlashcards}
                    onQuiz={handleGenerateQuiz}
                    onShowDepository={handleShowDepository}
                    loadingState={loadingState}
                />
                 <audio ref={audioRef} />
            </main>
            
            <StudyToolsSheet
                isOpen={isSheetOpen}
                setIsOpen={setIsSheetOpen}
                activeTool={activeTool}
                flashcards={flashcards}
                quiz={quiz}
                depository={flashcardDepository}
                isLoading={loadingState === 'generating'}
                paperSuggestions={paperSuggestions}
            />
        </div>
    );
}

const BookSelectionScreen = ({ onSelectBook, user, onSignIn, onSignOut }: { 
    onSelectBook: (path: string, title: string, bookId: string) => void,
    user: User | null,
    onSignIn: () => void,
    onSignOut: () => void
}) => {
    const [books, setBooks] = useState<Textbook[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const fetchBooks = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const userBooks = await getBooksForUser(user.uid);
            setBooks(userBooks);
        } catch (error: any) {
            toast({ variant: "destructive", title: "Failed to load your library", description: error.message });
        } finally {
            setIsLoading(false);
        }
    }, [user, toast]);

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);


     return (
        <main className="flex min-h-screen flex-col items-center p-8 bg-background">
            <header className="w-full max-w-5xl flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Book className="text-primary h-8 w-8"/>
                    <h1 className="text-2xl font-bold font-headline text-primary">StudyGrid</h1>
                </div>
                {user ? (
                    <Button variant="outline" onClick={onSignOut}><LogOut className="mr-2"/> Sign Out</Button>
                ) : (
                    <Button onClick={onSignIn}><LogIn className="mr-2" /> Sign in with Google</Button>
                )}
            </header>

            <div className="text-center my-12">
                <h2 className="text-4xl font-bold">Your AI-Powered Study Partner</h2>
                <p className="text-muted-foreground text-lg mt-2">
                    {user ? "Select a textbook to begin your study session, or upload a new one." : "Sign in to access your library and start learning."}
                </p>
            </div>
            
            {user ? (
                <div className="w-full max-w-5xl">
                    <BookUploader user={user} onUploadSuccess={fetchBooks} />
                    <Card className="mt-8">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Library /> Your Library</CardTitle>
                            <CardDescription>Select a textbook to begin studying.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                           {isLoading ? (
                                <div className="flex items-center justify-center p-8 col-span-full">
                                    <Loader2 className="animate-spin text-primary h-8 w-8" />
                                </div>
                           ) : books.length > 0 ? (
                                books.map(book => (
                                    <Button 
                                        key={book.id}
                                        variant="outline"
                                        className="w-full h-auto justify-start p-4 text-left flex flex-col items-start"
                                        onClick={() => onSelectBook(book.downloadUrl, book.title, book.id)}
                                    >
                                        <div className="flex items-center gap-3">
                                           <Book className="text-primary" />
                                           <span className="font-semibold">{book.title}</span>
                                        </div>
                                    </Button>
                                ))
                           ) : (
                               <p className="text-center text-muted-foreground p-8 col-span-full">Your library is empty. Upload your first textbook to get started!</p>
                           )}
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <Card className="w-full max-w-md p-8 flex flex-col items-center">
                    <CardTitle>Welcome!</CardTitle>
                    <CardDescription className="mt-2 mb-6">Please sign in to continue.</CardDescription>
                    <Button onClick={onSignIn} size="lg"><LogIn className="mr-2" /> Sign in with Google</Button>
                </Card>
            )}
        </main>
    );
}


export default function HomePage() {
  const { toast } = useToast();
  const [session, setSession] = useState<StudySession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
        await signInWithPopup(auth, provider);
    } catch (error) {
        console.error("Authentication error:", error);
        toast({ variant: 'destructive', title: 'Sign-in Failed', description: 'Could not sign in with Google. Please try again.'})
    }
  }

  const handleSignOut = async () => {
    try {
        await signOut(auth);
    } catch (error) {
         console.error("Sign out error:", error);
         toast({ variant: 'destructive', title: 'Sign-out Failed' })
    }
  }

  const handleSelectBook = async (pdfPath: string, title: string, bookId: string) => {
    setIsLoading(true);
    const pdfSource = pdfPath;
    try {
        // Firebase Storage URLs must be fetched through a proxy if CORS is not configured.
        // For simplicity, we assume public access or appropriate CORS settings.
        const pageCount = await getPageCount(pdfSource);
        setSession({ pdfSource, pageCount, title, bookId });
    } catch (e: any) {
        console.error(e);
        toast({ 
            variant: 'destructive', 
            title: `Failed to load ${title}`, 
            description: "There might be a problem with the file or network access. Check CORS settings on your bucket if this persists."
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
                <p className="text-sm text-muted-foreground">Loading...</p>
             </div>
        </main>
    )
  }

  if (session && user) {
    return <ViewerScreen session={session} onExit={handleExit} user={user} />;
  }

  return <BookSelectionScreen onSelectBook={handleSelectBook} user={user} onSignIn={handleSignIn} onSignOut={handleSignOut} />;
}
