'use client';

import { Book, PlusCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Textbook } from '@/types';

interface BookBagProps {
  textbooks: Textbook[];
  onSelectTextbook: (textbook: Textbook) => void;
  onUploadClick: () => void;
  isLoading: boolean;
}

export function BookBag({ textbooks, onSelectTextbook, onUploadClick, isLoading }: BookBagProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-8">
        <div className="text-center mb-8">
            <h1 className="text-5xl font-bold font-headline text-primary">TextBook Ace</h1>
            <p className="text-muted-foreground text-lg mt-2">Your AI-powered study library.</p>
        </div>

        <Card className="w-full max-w-2xl">
            <CardHeader>
                <CardTitle>My Book Bag</CardTitle>
                <CardDescription>Select a textbook to begin studying or upload a new one.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {textbooks.length > 0 ? (
                        textbooks.map((book) => (
                            <div key={book.id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-4">
                                    <Book className="h-8 w-8 text-primary" />
                                    <span className="font-medium">{book.title}</span>
                                </div>
                                <Button variant="outline" onClick={() => onSelectTextbook(book)}>
                                    Open
                                </Button>
                            </div>
                        ))
                    ) : (
                        <div className="text-center text-muted-foreground py-8">
                            <p>Your book bag is empty.</p>
                        </div>
                    )}
                </div>

                 <div className="mt-6 flex justify-center">
                    <Button onClick={onUploadClick} disabled={isLoading}>
                        {isLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <PlusCircle className="mr-2 h-4 w-4" />
                        )}
                        Upload New Textbook
                    </Button>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
