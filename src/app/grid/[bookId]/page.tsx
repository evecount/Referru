
'use client';

import { useEffect, useState, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Book } from 'lucide-react';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';

import type { Textbook, StoredFlashcard } from '@/types';
import { Button } from '@/components/ui/button';
import { KnowledgeGrid } from '@/components/app/knowledge-grid';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser, useFirestore } from '@/firebase';

export default function GridPage() {
    const pathname = usePathname();
    const bookId = pathname.split('/').pop() || '';
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    
    const [library, setLibrary] = useState<Textbook[]>([]);
    const [currentBook, setCurrentBook] = useState<Textbook | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const bookRef = useMemo(() => {
        if (!user || !bookId) return null;
        return doc(firestore, 'users', user.uid, 'books', bookId);
    }, [firestore, user, bookId]);

    const libraryRef = useMemo(() => {
        if (!user) return null;
        return collection(firestore, 'users', user.uid, 'books');
    }, [firestore, user]);

    useEffect(() => {
        const fetchBookAndLibrary = async () => {
            if (!user || !bookRef || !libraryRef) return;
            
            setIsLoading(true);
            try {
                const [bookSnap, librarySnap] = await Promise.all([
                    getDoc(bookRef),
                    getDocs(libraryRef)
                ]);

                if (bookSnap.exists()) {
                    setCurrentBook({ id: bookSnap.id, ...bookSnap.data() } as Textbook);
                } else {
                    setCurrentBook(null);
                }

                const books = librarySnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Textbook));
                setLibrary(books);

            } catch (error) {
                console.error("Error fetching book or library:", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (!isUserLoading) {
            fetchBookAndLibrary();
        }
    }, [user, isUserLoading, bookRef, libraryRef]);

    if (isLoading || isUserLoading) {
        return (
            <div className="p-8">
                <Skeleton className="h-8 w-48 mb-4" />
                <Skeleton className="h-6 w-96 mb-8" />
                <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4">
                <p>You must be logged in to view this page.</p>
                <Link href="/dashboard">
                    <Button>Back to Dashboard</Button>
                </Link>
            </div>
        )
    }
    
    if (!currentBook) {
        return (
             <div className="flex flex-col items-center justify-center h-screen gap-4">
                <p>Book not found.</p>
                <Link href="/dashboard">
                    <Button>Back to Dashboard</Button>
                </Link>
            </div>
        )
    }

    return (
        <main className="p-4 md:p-8">
            <header className="mb-8">
                 <Link href="/dashboard">
                    <Button variant="outline" size="sm" className="mb-4">
                       <ArrowLeft className="mr-2" />
                       Back to Dashboard
                    </Button>
                </Link>
                <div className="flex items-center gap-3">
                    <Book className="text-primary h-8 w-8" />
                    <div>
                        <h1 className="text-3xl font-bold font-headline">{currentBook.title}</h1>
                        <p className="text-muted-foreground">Knowledge Grid</p>
                    </div>
                </div>
            </header>
            
            <KnowledgeGrid 
                bookId={bookId} 
                userId={user.uid}
                library={library}
            />
        </main>
    )
}
