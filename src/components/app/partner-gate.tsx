'use client';

import { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PartnerApplicationForm } from './partner-application-form';
import type { UserProfile } from '@/types';

interface PartnerGateProps {
  userProfile: UserProfile;
  children: ReactNode;
}

export function PartnerGate({ userProfile, children }: PartnerGateProps) {
  
  if (!userProfile) {
    return (
        <Card className="w-full max-w-2xl">
            <CardHeader>
                <CardTitle>Error</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-destructive">Could not load your user profile. Please try refreshing the page.</p>
            </CardContent>
        </Card>
    );
  }


  switch (userProfile.vettingStatus) {
    case 'approved':
      return <>{children}</>;

    case 'pending':
      return (
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Application Submitted</CardTitle>
            <CardDescription>Thank you for applying to the Referru Partner Program.</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Your application is currently under review. We'll notify you via email once a decision has been made. This usually takes 2-3 business days.</p>
          </CardContent>
        </Card>
      );

    case 'denied':
      return (
         <Card className="w-full max-w-2xl border-destructive">
          <CardHeader>
            <CardTitle>Application Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Thank you for your interest in the Referru Partner Program. After careful review, we are unable to approve your application at this time.</p>
          </CardContent>
        </Card>
      );
    
    case 'new':
    default:
      // This covers new users who haven't applied yet.
      return <PartnerApplicationForm userProfile={userProfile} />;
  }
}
