import { BookOpenCheck } from 'lucide-react';
import type { ReactElement } from 'react';

export function Header(): ReactElement {
  return (
    <header className="py-4 px-6 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
      <div className="container mx-auto flex items-center gap-3">
        <BookOpenCheck className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold font-headline text-primary">
          TextBook Ace
        </h1>
      </div>
    </header>
  );
}
