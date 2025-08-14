
'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Book } from 'lucide-react';

import type { Textbook } from '@/types';
import { getBooksForUser } from '@/lib/firestore';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { KnowledgeGrid } from '@/components/app/knowledge-grid';
import { Skeleton } from '@/components/ui/skeleton';

export default function GridPage() {
    const pathname = usePathname();
    const bookId = pathname.split('/').pop() || '';
    const [user, setUser] = useState<User | null>(null);
    const [library, setLibrary] = useState<Textbook[]>([]);
    const [currentBook, setCurrentBook] = useState<Textbook | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                getBooksForUser(currentUser.uid).then(books => {
                    setLibrary(books);
                    const book = books.find(b => b.id === bookId);
                    setCurrentBook(book || null);
                    setIsLoading(false);
                });
            } else {
                setIsLoading(false);
            }
        });
        return () => unsubscribe();
    }, [bookId]);

    if (isLoading) {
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
                <Link href="/">
                    <Button>Back to Home</Button>
                </Link>
            </div>
        )
    }
    
    if (!currentBook) {
        return (
             <div className="flex flex-col items-center justify-center h-screen gap-4">
                <p>Book not found.</p>
                <Link href="/">
                    <Button>Back to Library</Button>
                </Link>
            </div>
        )
    }

    return (
        <main className="p-4 md:p-8">
            <header className="mb-8">
                 <Link href="/">
                    <Button variant="outline" size="sm" className="mb-4">
                       <ArrowLeft className="mr-2" />
                       Back to Library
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
