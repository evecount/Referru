'use client';

import { useState, useEffect } from 'react';
import { collectionGroup, query, where, getDocs, doc, writeBatch, getDoc } from 'firebase/firestore';
import { Loader2, Linkedin, Check, X, ShieldQuestion } from 'lucide-react';

import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import type { PartnerApplication, UserProfile } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

function PartnerVettingTab() {
  const [applications, setApplications] = useState<PartnerApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    const fetchApplications = async () => {
      setIsLoading(true);
      try {
        const appsRef = collectionGroup(firestore, 'partnerApplications');
        const q = query(appsRef, where('status', '==', 'pending'));
        const querySnapshot = await getDocs(q);
        
        const apps: PartnerApplication[] = [];
        for (const appDoc of querySnapshot.docs) {
          const appData = { id: appDoc.id, ...appDoc.data() } as PartnerApplication;
          const userDoc = await getDoc(doc(firestore, 'users', appData.userId));
          if (userDoc.exists()) {
              appData.userName = (userDoc.data() as UserProfile).name;
          }
          apps.push(appData);
        }
        setApplications(apps);
      } catch (error: any) {
        console.error("Failed to fetch applications:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch pending applications.' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchApplications();
  }, [firestore, toast]);
  
  const handleDecision = async (application: PartnerApplication, newStatus: 'approved' | 'denied') => {
    setIsSubmitting(application.id);
    try {
        const batch = writeBatch(firestore);
        const appRef = doc(firestore, 'users', application.userId, 'partnerApplications', application.id);
        batch.update(appRef, { status: newStatus });
        const userRef = doc(firestore, 'users', application.userId);
        batch.update(userRef, { vettingStatus: newStatus });
        await batch.commit();
        toast({ title: 'Success', description: `Application has been ${newStatus}.`});
        setApplications(apps => apps.filter(app => app.id !== application.id));
    } catch(error: any) {
        console.error('Failed to update application status:', error);
        toast({ variant: 'destructive', title: 'Update Failed', description: error.message });
    } finally {
        setIsSubmitting(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Partner Vetting Queue</CardTitle>
        <CardDescription>Review and approve new professionals applying to the partner program.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Applicant</TableHead>
              <TableHead>Professional Bio</TableHead>
              <TableHead className="text-center">Links</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  <Loader2 className="animate-spin text-primary mx-auto my-8" />
                </TableCell>
              </TableRow>
            ) : applications.length > 0 ? (
              applications.map(app => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{app.userName || 'N/A'}</TableCell>
                  <TableCell className="text-muted-foreground max-w-sm">{app.professionalBio}</TableCell>
                  <TableCell className="text-center">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <a href={app.linkedinUrl} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="icon">
                              <Linkedin />
                            </Button>
                          </a>
                        </TooltipTrigger>
                        <TooltipContent>View LinkedIn Profile</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                      {isSubmitting === app.id ? <Loader2 className="animate-spin ml-auto" /> : (
                          <>
                             <Button variant="destructive" size="icon" onClick={() => handleDecision(app, 'denied')}>
                                  <X />
                              </Button>
                             <Button variant="default" size="icon" onClick={() => handleDecision(app, 'approved')}>
                                  <Check />
                              </Button>
                          </>
                      )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-12">
                  The vetting queue is empty.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function DisputeResolutionTab() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Dispute Resolution</CardTitle>
                <CardDescription>Review and resolve flagged leads where a conflict exists between a partner and a salesperson.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                    <ShieldQuestion className="h-12 w-12 mx-auto mb-4" />
                    <p>There are no active disputes to resolve.</p>
                </div>
            </CardContent>
        </Card>
    );
}

export function AdminDashboard() {
  return (
    <div>
      <h1 className="text-3xl font-bold font-headline mb-2">Admin Dashboard</h1>
      <p className="text-muted-foreground mb-8">Vetting, Operations, and Marketplace Integrity.</p>

      <Tabs defaultValue="vetting">
        <TabsList className="mb-4">
            <TabsTrigger value="vetting">Partner Vetting</TabsTrigger>
            <TabsTrigger value="disputes">Dispute Resolution</TabsTrigger>
        </TabsList>
        <TabsContent value="vetting">
            <PartnerVettingTab />
        </TabsContent>
        <TabsContent value="disputes">
            <DisputeResolutionTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
