'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DollarSign, UserCheck, Phone, Mail, FileText, Loader2, Check, X, Handshake, CheckCircle } from 'lucide-react';
import type { Lead } from '@/types';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface LeadCardProps {
    lead: Lead;
    view: 'unclaimed' | 'claimed';
    salespersonId: string;
}

export function LeadCard({ lead, view, salespersonId }: LeadCardProps) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    // This function will eventually call the `processLeadClaim` Cloud Function
    const handleClaim = () => {
        setIsLoading(true);
        
        // In a real implementation, you would call the Cloud Function here.
        // For example: const claimLead = httpsCallable(functions, 'processLeadClaim');
        // await claimLead({ leadId: lead.id });
        
        // For now, we simulate the outcome of that function by updating the doc directly.
        const leadRef = doc(firestore, 'leads', lead.id);
        const updatedData = {
            status: 'claimed' as const,
            'ids.salespersonId': salespersonId,
            timeline: [
                ...lead.timeline,
                { status: 'claimed' as const, timestamp: new Date().toISOString() }
            ]
        };
        updateDocumentNonBlocking(leadRef, updatedData);
        
        toast({
            title: "Lead Claimed!",
            description: "The contact information is now available in your pipeline."
        });

        // The UI will update via the real-time listener, no need to setIsLoading(false)
    };

    // This function will eventually call `processAppointmentMet` or `processSaleSuccess`
    const handleStatusUpdate = (newStatus: 'appt_met' | 'sold' | 'rejected') => {
        setIsLoading(true);
        const leadRef = doc(firestore, 'leads', lead.id);
        const updatedData = {
            status: newStatus,
            timeline: [
                ...lead.timeline,
                { status: newStatus, timestamp: new Date().toISOString() }
            ]
        };
        updateDocumentNonBlocking(leadRef, updatedData);
        
        let toastTitle = "Lead Updated";
        let toastDescription = `Lead status has been changed to ${newStatus}.`;

        if (newStatus === 'sold') {
            toastTitle = "Sale Confirmed!";
            toastDescription = "The $200 commission has been processed.";
        } else if (newStatus === 'appt_met') {
            toastTitle = "Appointment Met!";
            toastDescription = "The $10 lead fee has been processed.";
        }

        toast({
            title: toastTitle,
            description: toastDescription,
        });

        // Don't set loading to false if sold, as the component might unmount or change view
        if (newStatus !== 'sold') {
            setIsLoading(false);
        }
    }

    if (view === 'unclaimed') {
        return (
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                             <CardTitle>New Opportunity</CardTitle>
                            <CardDescription>For {lead.publicData.interests?.join(', ')}</CardDescription>
                        </div>
                       <Badge variant="secondary">Submitted</Badge>
                    </div>
                </CardHeader>
                 <CardContent className="space-y-3">
                    {lead.publicData.quizScore && <div className="flex items-center gap-2"><UserCheck className="text-primary"/> <span>Lead Quiz Score: <strong>{lead.publicData.quizScore}%</strong></span></div>}
                    {lead.publicData.partnerNotes && <div className="flex items-start gap-2"><FileText className="text-primary mt-1"/> <p className="text-sm text-muted-foreground italic">"{lead.publicData.partnerNotes}"</p></div>}
                    
                    <div className="text-center py-2 filter blur-sm select-none">
                      <p className="text-lg font-bold text-muted-foreground/50">Contact Locked</p>
                    </div>

                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={handleClaim} disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : <DollarSign className="mr-2" />}
                        Claim Lead for $10
                    </Button>
                </CardFooter>
            </Card>
        );
    }

    // Claimed view
    return (
         <Card className={lead.status === 'sold' ? 'border-green-500 bg-green-500/5' : (lead.status === 'rejected' ? 'border-destructive/50 bg-destructive/5' : '')}>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>{lead.protectedData.firstName} {lead.protectedData.lastName}</CardTitle>
                        <CardDescription>Interested in {lead.publicData.interests?.join(', ')}</CardDescription>
                    </div>
                    <Badge variant={lead.status === 'sold' ? 'default' : (lead.status === 'rejected' ? 'destructive' : 'secondary')}
                           className={lead.status === 'sold' ? 'bg-green-600' : ''}
                    >
                        {lead.status}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                    <Phone className="text-primary"/> 
                    <a href={`tel:${lead.protectedData.phone}`} className="text-sm font-medium hover:underline">{lead.protectedData.phone}</a>
                </div>
                 <div className="flex items-center gap-2">
                    <Mail className="text-primary"/>
                    <a href={`mailto:${lead.protectedData.email}`} className="text-sm font-medium hover:underline">{lead.protectedData.email}</a>
                </div>
                 {lead.publicData.partnerNotes && <div className="flex items-start gap-2 pt-2"><FileText className="text-primary mt-1"/> <p className="text-sm text-muted-foreground italic">"{lead.publicData.partnerNotes}"</p></div>}
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-2">
                {isLoading ? <Loader2 className="animate-spin mx-auto"/> : (
                    <>
                        {lead.status === 'claimed' && (
                            <Button variant="outline" className="w-full" onClick={() => handleStatusUpdate('appt_met')}>
                                <Handshake className="mr-2" />
                                Mark Appointment Met
                            </Button>
                        )}
                        {lead.status === 'appt_met' && (
                            <Button className="w-full" onClick={() => handleStatusUpdate('sold')}>
                                <CheckCircle className="mr-2" />
                                Mark as Sold
                            </Button>
                        )}
                        {lead.status === 'sold' && (
                            <div className="text-green-600 font-semibold flex items-center gap-2">
                                <CheckCircle /> Sale Confirmed!
                            </div>
                        )}
                        {(lead.status === 'claimed' || lead.status === 'appt_met') && (
                            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive self-center" onClick={() => handleStatusUpdate('rejected')}>
                                <X className="mr-1" /> Not a Fit / Reject
                            </Button>
                        )}
                        {lead.status === 'rejected' && (
                            <div className="text-red-600 font-semibold flex items-center gap-2 self-center">
                                <X /> Lead Rejected
                            </div>
                        )}
                     </>
                )}
            </CardFooter>
        </Card>
    );
}
