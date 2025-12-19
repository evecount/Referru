'use client';

import Link from 'next/link';
import { Book, LogIn, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth } from '@/firebase';

export function AppHeader() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  const handleSignOut = async () => {
    if (auth) {
      await auth.signOut();
    }
  };

  return (
    <header className="w-full px-4 lg:px-6 h-16 flex items-center bg-background border-b sticky top-0 z-50">
      <Link href="/" className="flex items-center justify-center">
        <Book className="h-6 w-6 text-primary" />
        <span className="ml-2 text-xl font-bold font-headline text-primary">REFERRU</span>
      </Link>
      <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
        <Link href="/case-study" className="text-sm font-medium hover:underline underline-offset-4">
          Case Study
        </Link>
        <Link href="/#philosophy" className="text-sm font-medium hover:underline underline-offset-4">
          Philosophy
        </Link>
        <Link href="/#how-it-works" className="text-sm font-medium hover:underline underline-offset-4">
          How It Works
        </Link>
        <Link href="/#join" className="text-sm font-medium hover:underline underline-offset-4">
          Join
        </Link>
        {!isUserLoading && (
          <>
            {user ? (
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="mr-2" /> Sign Out
              </Button>
            ) : (
              <Link href="/dashboard">
                <Button>
                  <LogIn className="mr-2" /> Partner Portal
                </Button>
              </Link>
            )}
          </>
        )}
      </nav>
    </header>
  );
}
