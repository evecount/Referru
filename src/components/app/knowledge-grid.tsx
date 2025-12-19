
'use client';

import { useEffect, useState, useMemo } from 'react';
import { Loader2, Zap } from 'lucide-react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { summarizePage } from '@/ai/flows/summarize-pages-flow';
import { findConnections } from '@/ai/flows/find-connections-flow';
import type { StoredFlashcard, Connection, Textbook } from '@/types';
import { Skeleton } from '../ui/skeleton';
import { Badge } from '../ui/badge';
import { useFirestore } from '@/firebase';

interface KnowledgeGridProps {
    bookId: string;
    userId: string;
    library: Textbook[];
}

type PageTopic = {
    page: number;
    summary: string;
    connections: Connection[];
    isLoading: boolean;
}

export function KnowledgeGrid({ bookId, userId, library }: KnowledgeGridProps) {
    const [pageTopics, setPageTopics] = useState<PageTopic[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const firestore = useFirestore();

    const otherBooks = useMemo(() => 
        library.filter(book => book.id !== bookId).map(book => ({ id: book.id, title: book.title })),
        [library, bookId]
    );

    useEffect(() => {
        const fetchAndProcessData = async () => {
            setIsLoading(true);
            const flashcardsCollection = collection(firestore, 'users', userId, 'books', bookId, 'flashcards');
            const q = query(flashcardsCollection, orderBy('createdAt', 'asc'));
            const querySnapshot = await getDocs(q);
            const flashcards = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StoredFlashcard));
            
            // Group flashcards by page to get unique pages
            const pagesWithFlashcards = flashcards.reduce((acc, card) => {
                if (!acc.has(card.page)) {
                    acc.set(card.page, []);
                }
                acc.get(card.page)!.push(card);
                return acc;
            }, new Map<number, StoredFlashcard[]>());
            
            const sortedPages = Array.from(pagesWithFlashcards.keys()).sort((a,b) => a - b);
            
            if (sortedPages.length === 0) {
                setIsLoading(false);
                return;
            }

            // Initialize topics state
            const initialTopics = sortedPages.map(page => ({
                page,
                summary: '',
                connections: [],
                isLoading: true,
            }));
            setPageTopics(initialTopics);

            // Process each page sequentially to avoid rate limiting
            for (let i = 0; i < sortedPages.length; i++) {
                const pageNum = sortedPages[i];
                const cards = pagesWithFlashcards.get(pageNum)!;
                const content = cards.map(c => `${c.question}\n${c.answer}`).join('\n\n');

                try {
                    const summary = await summarizePage(content);
                    
                    let connections: Connection[] = [];
                    if (summary && otherBooks.length > 0) {
                        connections = await findConnections({ summary, library: otherBooks });
                    }
                    
                    setPageTopics(prev => prev.map(topic => 
                        topic.page === pageNum 
                        ? { ...topic, summary, connections, isLoading: false } 
                        : topic
                    ));
                } catch (error) {
                    console.error(`Failed to process page ${pageNum}:`, error);
                     setPageTopics(prev => prev.map(topic => 
                        topic.page === pageNum 
                        ? { ...topic, summary: "Error generating content.", connections: [], isLoading: false } 
                        : topic
                    ));
                }
            }
            
            setIsLoading(false);
        };

        if (firestore) {
            fetchAndProcessData();
        }
    }, [bookId, userId, otherBooks, firestore]);
    
    if (isLoading && pageTopics.length === 0) {
        return (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        )
    }

    if (!isLoading && pageTopics.length === 0) {
        return (
            <div className="text-center py-16">
                <h3 className="text-xl font-semibold">No Content for Grid</h3>
                <p className="text-muted-foreground mt-2">
                    Generate some flashcards in this book to start building your Knowledge Grid.
                </p>
            </div>
        );
    }
    

    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pageTopics.map(topic => (
                <Card key={topic.page} className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Page {topic.page}</CardTitle>
                        {topic.isLoading ? (
                             <Skeleton className="h-5 w-3/4" />
                        ) : (
                             <CardDescription className="line-clamp-2">{topic.summary}</CardDescription>
                        )}
                    </CardHeader>
                    <CardContent className="flex-grow">
                        {topic.isLoading ? (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="animate-spin text-primary" />
                            </div>
                        ) : topic.connections.length > 0 ? (
                           <div className="space-y-3">
                             <h4 className="text-sm font-semibold flex items-center gap-2 text-muted-foreground"><Zap className="text-primary" /> Connections</h4>
                             {topic.connections.map((conn, index) => (
                                <div key={index} className="p-3 bg-secondary/50 rounded-md">
                                    <p className="font-semibold text-sm">{conn.title}</p>
                                    <p className="text-xs text-muted-foreground mt-1">{conn.reason}</p>
                                </div>
                             ))}
                           </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center pt-4">No connections found.</p>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

    