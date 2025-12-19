
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Loader2, ArrowLeft, ArrowRight, Book, Library, LogIn, LogOut, Mail, KeyRound, BrainCircuit } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { type User, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { collection, addDoc, getDocs, query, orderBy, where } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useAuth } from '@/firebase';

import { getPageCount, getPdfDocument } from '@/lib/pdf-parser';
import { PdfViewer } from '@/components/app/pdf-viewer';
import type { FlashcardType, QuizType, StoredFlashcard, Textbook, PaperSuggestion, Connection } from '@/types';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { findConnections } from '@/ai/flows/find-connections-flow';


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

function ViewerScreen({ session, onExit, user, library }: { session: StudySession, onExit: () => void, user: User, library: Textbook[] }) {
    
    const [bookmarks, setBookmarks] = useLocalStorage<{[bookId: string]: number}>('studygrid-bookmarks', {});

    const [currentPage, setCurrentPage] = useState<number>(() => bookmarks[session.bookId] || 1);
    
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const { toast } = useToast();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const firestore = useFirestore();
    
    const [flashcardDepository, setFlashcardDepository] = useState<StoredFlashcard[]>([]);

    const [loadingState, setLoadingState] = useState<LoadingState>('idle');
    const [activeTool, setActiveTool] = useState<'flashcards' | 'quiz' | 'depository' | 'connections' | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [extractedText, setExtractedText] = useState('');
    const [pageSummary, setPageSummary] = useState('');
    const [isPageAnalyzed, setIsPageAnalyzed] = useState(false);
    const [flashcards, setFlashcards] = useState<FlashcardType[]>([]);
    const [quiz, setQuiz] = useState<QuizType | null>(null);
    const [paperSuggestions, setPaperSuggestions] = useState<PaperSuggestion[]>([]);
    const [connections, setConnections] = useState<Connection[]>([]);
    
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
        if (user && firestore) {
            const flashcardsCollection = collection(firestore, 'users', user.uid, 'books', session.bookId, 'flashcards');
            getDocs(flashcardsCollection).then(snapshot => {
                const userFlashcards = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StoredFlashcard));
                setFlashcardDepository(userFlashcards);
            });
        }

        return () => {
            pdfDoc?.destroy();
        }
    }, [session.pdfSource, session.bookId, onExit, toast, user, firestore]);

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
        if (!isPageAnalyzed) {
            const analyzedText = await handleAnalyzePage();
             if (!analyzedText) return null;
             textToSummarize = analyzedText;
        }
        
        try {
            if (!pageSummary) {
                const summary = await summarizePage(textToSummarize);
                setPageSummary(summary);
                return summary;
            }
            return pageSummary;
        } catch(e: any) {
             toast({ variant: 'destructive', title: "Summarization Failed", description: e.message });
             return null;
        }
    }

    const handleGenerateFlashcards = async () => {
        if (!user || !firestore) {
             toast({ variant: 'destructive', title: "Sign in required", description: "You must be signed in to save flashcards." });
             return;
        }
        if (!canvasRef.current) return;

        setFlashcards([]);
        setPaperSuggestions([]);
        setConnections([]);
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
                 const newStoredFlashcards = flashcardResult.map(fc => ({ ...fc, page: currentPage, createdAt: Date.now() }));
                 const flashcardsCollection = collection(firestore, 'users', user.uid, 'books', session.bookId, 'flashcards');
                 await Promise.all(newStoredFlashcards.map(card => addDoc(flashcardsCollection, card)));
                 
                 const snapshot = await getDocs(flashcardsCollection);
                 const updatedDepository = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StoredFlashcard));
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
        let textToUse = extractedText;
        if (!isPageAnalyzed) {
             const analyzedText = await handleAnalyzePage();
             if (!analyzedText) return;
             textToUse = analyzedText;
        }
        setQuiz(null);
        setConnections([]);
        setActiveTool('quiz');
        setIsSheetOpen(true);
        setLoadingState('generating');
        try {
            const result = await generateQuiz(textToUse);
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

    const handleFindConnections = async () => {
        setConnections([]);
        setActiveTool('connections');
        setIsSheetOpen(true);
        setLoadingState('generating');

        try {
            const summary = await handleSummarizePage();
            if (!summary) {
                toast({ variant: 'destructive', title: "Action Failed", description: "Could not analyze the page to generate content." });
                setIsSheetOpen(false);
                return;
            }
            
            const otherBooks = library
                .filter(book => book.id !== session.bookId)
                .map(book => ({ id: book.id, title: book.title }));

            if (otherBooks.length === 0) {
                setConnections([]); // Set to empty to show message
            } else {
                const connectionResult = await findConnections({ summary, library: otherBooks });
                setConnections(connectionResult);
            }

        } catch (e: any) {
            toast({ variant: 'destructive', title: "Connection Finding Failed", description: e.message });
        } finally {
            setLoadingState('idle');
        }
    };
    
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
        if (!isPageAnalyzed) {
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
                    onFindConnections={handleFindConnections}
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
                connections={connections}
            />
        </div>
    );
}

const authFormSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters long." }),
});

function AuthForm({ onAuthSuccess }: { onAuthSuccess: () => void }) {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const auth = useAuth();
    
    const form = useForm<z.infer<typeof authFormSchema>>({
        resolver: zodResolver(authFormSchema),
        defaultValues: { email: "", password: "" },
    });

    const handleAuthAction = async (values: z.infer<typeof authFormSchema>, action: 'signIn' | 'signUp') => {
        setIsLoading(true);
        try {
            if (action === 'signUp') {
                await createUserWithEmailAndPassword(auth, values.email, values.password);
                toast({ title: "Account Created!", description: "You have been signed in." });
            } else {
                await signInWithEmailAndPassword(auth, values.email, values.password);
                toast({ title: "Signed In", description: "Welcome back!" });
            }
            onAuthSuccess();
        } catch (error: any) {
            console.error(`${action} error:`, error);
            const description = error.code === 'auth/email-already-in-use' ? 'An account with this email already exists.'
                              : error.code === 'auth/invalid-credential' ? 'Invalid email or password.'
                              : `An error occurred: ${error.message}`;
            toast({ variant: 'destructive', title: `Sign-${action === 'signIn' ? 'in' : 'up'} Failed`, description });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Create Account</TabsTrigger>
            </TabsList>
            <Form {...form}>
                <form>
                    <TabsContent value="signin">
                        <CardContent className="space-y-4 pt-6">
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl><Input placeholder="you@example.com" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="password" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" disabled={isLoading} onClick={form.handleSubmit(v => handleAuthAction(v, 'signIn'))}>
                                {isLoading ? <Loader2 className="animate-spin"/> : <LogIn className="mr-2"/>}
                                Sign In
                            </Button>
                        </CardFooter>
                    </TabsContent>
                    <TabsContent value="signup">
                        <CardContent className="space-y-4 pt-6">
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl><Input placeholder="you@example.com" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="password" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </CardContent>
                        <CardFooter>
                           <Button className="w-full" disabled={isLoading} onClick={form.handleSubmit(v => handleAuthAction(v, 'signUp'))}>
                                {isLoading ? <Loader2 className="animate-spin"/> : <Mail className="mr-2"/>}
                                Create Account
                            </Button>
                        </CardFooter>
                    </TabsContent>
                </form>
            </Form>
        </Tabs>
    );
}

const BookSelectionScreen = ({ onSelectBook, onSignIn, onSignOut }: { 
    onSelectBook: (book: Textbook) => void,
    onSignIn: () => void,
    onSignOut: () => void
}) => {
    const { user, isUserLoading } = useUser();
    const [books, setBooks] = useState<Textbook[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const firestore = useFirestore();
    const { toast } = useToast();

    const fetchBooks = useCallback(async (uid: string) => {
        if (!firestore) return;
        setIsLoading(true);
        try {
            const booksCollection = collection(firestore, 'users', uid, 'books');
            const q = query(booksCollection, orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            const userBooks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Textbook));
            setBooks(userBooks);
        } catch (error: any) {
            toast({ variant: "destructive", title: "Failed to load your library", description: error.message });
        } finally {
            setIsLoading(false);
        }
    }, [firestore, toast]);
    
    useEffect(() => {
        if (user) {
            fetchBooks(user.uid);
        } else {
            setBooks([]);
            if (!isUserLoading) {
              setIsLoading(false);
            }
        }
    }, [user, isUserLoading, fetchBooks]);


     return (
        <main className="flex min-h-screen flex-col items-center p-8 bg-background">
            <header className="w-full max-w-5xl flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Book className="text-primary h-8 w-8"/>
                    <h1 className="text-2xl font-bold font-headline text-primary">REFERRU</h1>
                </div>
                {user && (
                    <Button variant="outline" onClick={onSignOut}><LogOut className="mr-2"/> Sign Out</Button>
                )}
            </header>

            <div className="text-center my-12">
                <h2 className="text-4xl font-bold">Your Performance-Based Referral Platform</h2>
                <p className="text-muted-foreground text-lg mt-2">
                    {user ? "Manage your referrals or upload training materials." : "Sign in to access your dashboard."}
                </p>
            </div>
            
            {isUserLoading ? (
                <div className="flex items-center justify-center p-8 col-span-full">
                    <Loader2 className="animate-spin text-primary h-8 w-8" />
                </div>
            ) : user ? (
                <div className="w-full max-w-5xl">
                    <BookUploader user={user} onUploadSuccess={() => fetchBooks(user.uid)} />
                    <Card className="mt-8">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Library /> Training Materials</CardTitle>
                            <CardDescription>Select a document to review.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                           {isLoading ? (
                                <div className="flex items-center justify-center p-8 col-span-full">
                                    <Loader2 className="animate-spin text-primary h-8 w-8" />
                                </div>
                           ) : books.length > 0 ? (
                                books.map(book => (
                                    <Card key={book.id} className="flex flex-col">
                                        <CardContent className="p-4 flex-grow flex items-start gap-3">
                                            <Book className="text-primary mt-1" />
                                            <span className="font-semibold">{book.title}</span>
                                        </CardContent>
                                        <CardFooter className="p-2 border-t flex gap-2">
                                            <Button 
                                                variant="secondary"
                                                className="w-full"
                                                onClick={() => onSelectBook(book)}
                                            >
                                                Study
                                            </Button>
                                            <Link href={`/grid/${book.id}`} className="w-full">
                                                <Button variant="outline" className="w-full">
                                                    <BrainCircuit />
                                                    Grid
                                                </Button>
                                            </Link>
                                        </CardFooter>
                                    </Card>
                                ))
                           ) : (
                               <p className="text-center text-muted-foreground p-8 col-span-full">Your library is empty. Upload your first training document to get started!</p>
                           )}
                        </CardContent>
                    </Card>
                </div>
            ) : (
                 <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <CardTitle>Welcome to REFERRU</CardTitle>
                        <CardDescription>Sign in or create an account to continue.</CardDescription>
                    </CardHeader>
                    <AuthForm onAuthSuccess={() => {}} />
                    <div className="relative my-4">
                        <Separator />
                        <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-background px-2 text-sm text-muted-foreground">OR</span>
                    </div>
                     <CardFooter>
                        <Button variant="outline" className="w-full" onClick={onSignIn}><LogIn className="mr-2" /> Continue with Google</Button>
                     </CardFooter>
                </Card>
            )}
        </main>
    );
}


export default function HomePage() {
  const { toast } = useToast();
  const [session, setSession] = useState<StudySession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  
  const handleSignIn = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
        await signInWithPopup(auth, provider);
    } catch (error: any) {
        console.error("Authentication error:", error);
        const description = error.code === 'auth/popup-closed-by-user' ? 'The sign-in window was closed before completing.' : 'Could not sign in with Google. Please try again.';
        toast({ variant: 'destructive', title: 'Sign-in Failed', description });
    }
  }

  const handleSignOut = async () => {
    if (!auth) return;
    try {
        await signOut(auth);
    } catch (error) {
         console.error("Sign out error:", error);
         toast({ variant: 'destructive', title: 'Sign-out Failed' })
    }
  }

  const handleSelectBook = async (book: Textbook) => {
    setIsLoading(true);
    try {
        const pageCount = await getPageCount(book.downloadUrl);
        setSession({ 
            pdfSource: book.downloadUrl, 
            pageCount, 
            title: book.title, 
            bookId: book.id 
        });
    } catch (e: any) {
        console.error(e);
        toast({ 
            variant: 'destructive', 
            title: `Failed to load ${book.title}`, 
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

  if (isUserLoading) {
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
    // This is a temporary measure, we need to pass the full library down.
    return <ViewerScreen session={session} onExit={handleExit} user={user} library={[]} />;
  }

  return (
      <BookSelectionScreen 
          onSelectBook={handleSelectBook}
          onSignIn={handleSignIn} 
          onSignOut={handleSignOut}
       />
   );
}

    