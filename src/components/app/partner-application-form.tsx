
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import type { UserProfile } from '@/types';
import { addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const applicationSchema = z.object({
  professionalBio: z.string().min(50, { message: 'Please provide a detailed bio of at least 50 characters.' }),
  linkedinUrl: z.string().url({ message: 'Please enter a valid LinkedIn profile URL.' }),
});

interface PartnerApplicationFormProps {
  userProfile: UserProfile;
}

export function PartnerApplicationForm({ userProfile }: PartnerApplicationFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof applicationSchema>>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { professionalBio: '', linkedinUrl: '' },
  });

  const onSubmit = async (values: z.infer<typeof applicationSchema>) => {
    setIsLoading(true);

    try {
      // 1. Create the application record
      const applicationRef = doc(firestore, `users/${userProfile.id}/partnerApplications`, 'application');
      const applicationData = {
        userId: userProfile.id,
        professionalCredentials: `${values.professionalBio}\n\nLinkedIn: ${values.linkedinUrl}`,
        status: 'pending',
        createdAt: Date.now(),
      };
      // Use non-blocking write for the application itself
      addDocumentNonBlocking(collection(firestore, `users/${userProfile.id}/partnerApplications`), applicationData);


      // 2. Update the user's profile to reflect the new status and credentials
      const userDocRef = doc(firestore, 'users', userProfile.id);
      const userUpdateData = {
        vettingStatus: 'pending',
        professionalBio: values.professionalBio,
        linkedinUrl: values.linkedinUrl,
      };

      // Also non-blocking, but we want to provide feedback.
      // The `set` operation merges data by default if the document exists.
      setDocumentNonBlocking(userDocRef, userUpdateData, { merge: true });

      toast({
        title: 'Application Submitted!',
        description: 'We have received your application and will review it shortly.',
      });
      // No need to manually refresh, the real-time listener in PartnerGate will do it.

    } catch (error: any) {
      console.error('Application submission error:', error);
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: error.message || 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Apply to the Partner Program</CardTitle>
        <CardDescription>
          Tell us about your professional background to get access to exclusive referral campaigns.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="professionalBio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Professional Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe your industry experience, network, and why you'd be a great partner..."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="linkedinUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>LinkedIn Profile URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://linkedin.com/in/yourprofile" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Application
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
