'use client';

import { useMemo } from 'react';
import { collection, query, where } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { Lead, UserProfile } from '@/types';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LeadCard } from '@/components/app/lead-card';


interface SalesDashboardProps {
    userProfile: UserProfile;
}

export function SalesDashboard({ userProfile }: SalesDashboardProps) {
  const firestore = useFirestore();
  const leadsCollectionRef = useMemoFirebase(() => collection(firestore, 'leads'), [firestore]);

  const unclaimedLeadsQuery = useMemoFirebase(() => {
    if (!userProfile?.brandId || !leadsCollectionRef) return null;
    return query(
        leadsCollectionRef, 
        where('status', '==', 'submitted'),
        where('ids.brandId', '==', userProfile.brandId)
    );
  }, [leadsCollectionRef, userProfile?.brandId]);

  const claimedLeadsQuery = useMemoFirebase(() => {
    if (!leadsCollectionRef) return null;
    return query(
        leadsCollectionRef, 
        where('ids.salespersonId', '==', userProfile.id)
    );
  }, [leadsCollectionRef, userProfile.id]);


  const { data: unclaimedLeads, isLoading: isLoadingUnclaimed } = useCollection<Lead>(unclaimedLeadsQuery);
  const { data: claimedLeads, isLoading: isLoadingClaimed } = useCollection<Lead>(claimedLeadsQuery);


  return (
    <div>
      <h1 className="text-3xl font-bold font-headline mb-2">Sales Dashboard</h1>
      <p className="text-muted-foreground mb-8">Your command center for claiming and managing new opportunities.</p>

      <Tabs defaultValue="new">
        <TabsList>
            <TabsTrigger value="new">New Opportunities ({unclaimedLeads?.length || 0})</TabsTrigger>
            <TabsTrigger value="pipeline">My Pipeline ({claimedLeads?.length || 0})</TabsTrigger>
        </TabsList>
        <TabsContent value="new">
            <Card>
                <CardHeader>
                    <CardTitle>Lead Feed</CardTitle>
                    <CardDescription>These are new, unclaimed leads submitted by our partner network for your brand. Claim them to reveal contact details.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {isLoadingUnclaimed ? (
                        <div className="col-span-full flex justify-center py-12">
                            <Loader2 className="animate-spin text-primary h-8 w-8"/>
                        </div>
                    ) : unclaimedLeads && unclaimedLeads.length > 0 ? (
                        unclaimedLeads.map(lead => (
                            <LeadCard key={lead.id} lead={lead} view="unclaimed" salespersonId={userProfile.id} />
                        ))
                    ) : (
                         <div className="col-span-full text-center py-12 text-muted-foreground">
                            There are currently no new leads.
                        </div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
         <TabsContent value="pipeline">
             <Card>
                <CardHeader>
                    <CardTitle>My Pipeline</CardTitle>
                    <CardDescription>These are the leads you have claimed. Follow up and update their status as you make progress.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                     {isLoadingClaimed ? (
                        <div className="col-span-full flex justify-center py-12">
                            <Loader2 className="animate-spin text-primary h-8 w-8"/>
                        </div>
                    ) : claimedLeads && claimedLeads.length > 0 ? (
                        claimedLeads.map(lead => (
                            <LeadCard key={lead.id} lead={lead} view="claimed" salespersonId={userProfile.id} />
                        ))
                    ) : (
                         <div className="col-span-full text-center py-12 text-muted-foreground">
                            You have not claimed any leads yet.
                        </div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
