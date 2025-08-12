
'use client';

import { useState, useCallback } from 'react';
import { Loader2, ArrowLeft, ArrowRight, BookUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { getPageCount } from '@/lib/pdf-parser';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { PdfLoader } from '@/components/app/pdf-loader';
import { PdfViewer } from '@/components/app/pdf-viewer';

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

function ViewerScreen({ session, resetSession }: { session: StudySession, resetSession: () => void }) {
    const [currentPage, setCurrentPage] = useState(1);

    return (
        <div className="flex flex-col h-screen bg-secondary/20">
            <header className="flex items-center justify-between p-2 border-b border-border bg-background shadow-sm">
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
            <main className="flex-1 overflow-auto p-4">
                <PdfViewer pdfUrl={session.pdfSource} pageNumber={currentPage} />
            </main>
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
