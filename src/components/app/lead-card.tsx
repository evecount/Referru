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

    const handleClaim = async () => {
        setIsLoading(true);
        const leadRef = doc(firestore, 'leads', lead.id);
        const updatedData = {
            status: 'claimed',
            'ids.salespersonId': salespersonId,
            timeline: [
                ...lead.timeline,
                { status: 'claimed', timestamp: new Date().toISOString() }
            ]
        };
        // This is a non-blocking update. The UI will update automatically via the listener.
        updateDocumentNonBlocking(leadRef, updatedData);
        
        toast({
            title: "Lead Claimed!",
            description: "The contact information is now available in your pipeline."
        });

        // No need to set loading to false, as the component will re-render in the new list
    };

    const handleStatusUpdate = (newStatus: 'appt_met' | 'sold' | 'rejected') => {
        setIsLoading(true);
        const leadRef = doc(firestore, 'leads', lead.id);

        let finalStatus: Lead['status'] = lead.status;
        if(newStatus === 'appt_met' && lead.status === 'claimed') finalStatus = 'appt_met';
        if(newStatus === 'sold' && (lead.status === 'claimed' || lead.status === 'appt_met')) finalStatus = 'sold';
        if(newStatus === 'rejected') finalStatus = 'rejected';

        const updatedData = {
            status: finalStatus,
            timeline: [
                ...lead.timeline,
                { status: newStatus, timestamp: new Date().toISOString() }
            ]
        };
        updateDocumentNonBlocking(leadRef, updatedData);
        toast({
            title: "Lead Updated",
            description: `Lead status has been changed to ${finalStatus}.`
        });
        setIsLoading(false);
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
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={handleClaim} disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : <DollarSign />}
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
                    <Badge variant={lead.status === 'sold' ? 'default' : (lead.status === 'rejected' ? 'destructive' : 'outline')}>{lead.status}</Badge>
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
            <CardFooter className="flex flex-col gap-2">
                {lead.status === 'claimed' && (
                    <Button variant="outline" className="w-full" onClick={() => handleStatusUpdate('appt_met')} disabled={isLoading}>
                         {isLoading ? <Loader2 className="animate-spin" /> : <Handshake />}
                         Mark Appointment Met
                    </Button>
                )}
                 {lead.status === 'appt_met' && (
                     <Button className="w-full" onClick={() => handleStatusUpdate('sold')} disabled={isLoading}>
                         {isLoading ? <Loader2 className="animate-spin" /> : <CheckCircle />}
                         Mark as Sold
                    </Button>
                )}
                 {lead.status === 'sold' && (
                     <div className="text-green-600 font-semibold flex items-center gap-2">
                        <CheckCircle /> Sale Confirmed!
                    </div>
                )}
                {(lead.status === 'claimed' || lead.status === 'appt_met') && (
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleStatusUpdate('rejected')} disabled={isLoading}>
                        <X className="mr-1" /> Not a Fit / Reject
                    </Button>
                )}
                 {lead.status === 'rejected' && (
                     <div className="text-red-600 font-semibold flex items-center gap-2">
                        <X /> Lead Rejected
                    </div>
                 )}
            </CardFooter>
        </Card>
    );
}
