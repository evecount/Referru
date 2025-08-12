'use client';

import type { User } from 'firebase/auth';
import { Book, PlusCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Textbook } from '@/types';
import { AuthButton } from './auth-button';

interface BookBagProps {
  user: User;
  textbooks: Textbook[];
  onSelectTextbook: (textbook: Textbook) => void;
  onUploadClick: () => void;
  isLoading: boolean;
}

export function BookBag({ user, textbooks, onSelectTextbook, onUploadClick, isLoading }: BookBagProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 md:p-8">
        <header className="w-full max-w-4xl flex justify-between items-center mb-4">
            <div className="text-left">
                <h1 className="text-3xl md:text-4xl font-bold font-headline text-primary">TextBook Ace</h1>
                <p className="text-muted-foreground text-md md:text-lg mt-1">Your AI-powered study library.</p>
            </div>
            <AuthButton user={user} />
        </header>

        <Card className="w-full max-w-4xl">
            <CardHeader>
                <CardTitle>My Book Bag</CardTitle>
                <CardDescription>Select a textbook to begin studying or upload a new one.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {textbooks.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {textbooks.map((book) => (
                            <Card key={book.id} className="flex flex-col justify-between">
                                <CardHeader>
                                    <div className="flex justify-center mb-4">
                                        <Book className="h-12 w-12 text-primary/80" />
                                    </div>
                                    <CardTitle className="text-lg text-center">{book.title}</CardTitle>
                                </CardHeader>
                                <CardFooter className="flex justify-center">
                                    <Button variant="outline" onClick={() => onSelectTextbook(book)}>
                                        Open
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                        </div>
                    ) : (
                        <div className="text-center text-muted-foreground py-16 border-2 border-dashed rounded-lg">
                            <Book className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                            <p className="font-semibold">Your book bag is empty.</p>
                            <p className="text-sm">Click below to upload your first textbook.</p>
                        </div>
                    )}
                </div>

            </CardContent>
             <CardFooter className="mt-6 flex justify-center">
                <Button onClick={onUploadClick} disabled={isLoading} size="lg">
                    {isLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <PlusCircle className="mr-2 h-4 w-4" />
                    )}
                    Upload New Textbook
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}
