'use client';

import Link from 'next/link';
import { Loader2, ShieldX } from 'lucide-react';
import { doc } from 'firebase/firestore';

import { useUser, useDoc, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import type { UserProfile } from '@/types';
import { AppHeader } from '@/components/app/app-header';
import { BrandDashboard } from '@/components/app/brand-dashboard';
import { BrandGate } from '@/components/app/brand-gate';

export default function BrandPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const userDocRef = user ? doc(firestore, 'users', user.uid) : null;
    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

    if (isUserLoading || isProfileLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="animate-spin text-primary h-12 w-12" />
            </div>
        );
    }
    
    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4">
                 <ShieldX className="h-16 w-16 text-destructive" />
                <h1 className="text-2xl font-bold">Access Denied</h1>
                <p>You must be logged in to view this page.</p>
                <Link href="/dashboard">
                    <Button variant="outline">Go to Login</Button>
                </Link>
            </div>
        )
    }

    return (
        <BrandGate userProfile={userProfile}>
            <div className="flex flex-col min-h-screen">
                <AppHeader />
                <main className="flex-1 p-4 md:p-8">
                   <BrandDashboard userProfile={userProfile!} />
                </main>
            </div>
        </BrandGate>
    );
}
