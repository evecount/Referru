import { BookOpenCheck } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

interface HeaderProps {
    children?: ReactNode;
}

export function Header({ children }: HeaderProps): ReactElement {
  return (
    <header className="py-2 px-4 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-20 flex-shrink-0">
      <div className="container mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
            <BookOpenCheck className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-bold font-headline text-primary">
            TextBook Ace
            </h1>
        </div>
        {children}
      </div>
    </header>
  );
}
