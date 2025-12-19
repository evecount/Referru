'use client';

import Link from 'next/link';
import { Loader2, ShieldX } from 'lucide-react';

import { useUser, useDoc } from '@/firebase';
import { Button } from '@/components/ui/button';
import type { UserProfile } from '@/types';
import { AdminGate } from '@/components/app/admin-gate';
import { AppHeader } from '@/components/app/app-header';
import { AdminDashboard } from '@/components/app/admin-dashboard';
import { doc, getFirestore } from 'firebase/firestore';

export default function AdminPage() {
    const { user, isUserLoading } = useUser();
    const firestore = getFirestore();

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
        <AdminGate userProfile={userProfile}>
            <div className="flex flex-col min-h-screen">
                <AppHeader />
                <main className="flex-1 p-4 md:p-8">
                   <AdminDashboard />
                </main>
            </div>
        </AdminGate>
    );
}
