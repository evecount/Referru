'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { UserProfile } from '@/types';

interface SalesGateProps {
  userProfile: UserProfile | null;
  children: ReactNode;
}

export function SalesGate({ userProfile, children }: SalesGateProps) {
  if (userProfile && (userProfile.role === 'sales' || userProfile.role === 'admin')) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4 text-center">
      <ShieldX className="h-16 w-16 text-destructive" />
      <h1 className="text-2xl font-bold">Access Denied</h1>
      <p className="text-muted-foreground max-w-sm">
        You do not have the required permissions to access this page. This area is for salespeople and administrators only.
      </p>
      <Link href="/dashboard">
        <Button variant="outline">Return to Dashboard</Button>
      </Link>
    </div>
  );
}
