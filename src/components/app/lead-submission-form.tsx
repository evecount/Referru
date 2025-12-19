'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { collection } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent } from '../ui/card';

const formSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required." }),
  lastName: z.string().min(1, { message: "Last name is required." }),
  phone: z.string().min(8, { message: "Please enter a valid phone number." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  bestTimeToCall: z.string().optional(),
  interests: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one item.",
  }),
  notes: z.string().optional(),
});

interface LeadSubmissionFormProps {
    partnerId: string;
    campaignId: string;
    brandId: string;
    brandName: string;
    interests: string[];
}

export function LeadSubmissionForm({ partnerId, campaignId, brandId, brandName, interests }: LeadSubmissionFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { 
        firstName: '', 
        lastName: '',
        phone: '', 
        email: '', 
        interests: [],
        notes: ''
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    
    if (!firestore) {
        toast({ variant: 'destructive', title: 'Database service not available.'});
        setIsLoading(false);
        return;
    }

    try {
        const leadData = {
            status: 'submitted',
            ids: {
                partnerId,
                campaignId,
                brandId,
                salespersonId: null,
            },
            publicData: {
                interests: values.interests,
                partnerNotes: values.notes || '',
            },
            protectedData: {
                firstName: values.firstName,
                lastName: values.lastName,
                phone: values.phone,
                email: values.email,
            },
            timeline: [
                { status: 'submitted', timestamp: new Date().toISOString() }
            ]
        };

        await addDocumentNonBlocking(collection(firestore, 'leads'), leadData);
      
        setIsSubmitted(true);
    } catch (error: any) {
      console.error('Lead submission error:', error);
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: error.message || 'An unexpected error occurred. Please try again.',
      });
      setIsLoading(false);
    } 
    // We don't turn off loading here because we transition to the "Thank You" state
  };
  
  if (isSubmitted) {
    return (
        <div className="text-center p-8">
            <h3 className="text-2xl font-bold text-primary">Thank You!</h3>
            <p className="text-muted-foreground mt-2">Your introduction has been sent. A verified specialist from {brandName} will reach out within 24 hours.</p>
        </div>
    )
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
           <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl><Input placeholder="John" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                 <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl><Input placeholder="Doe" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
           </div>
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Best Contact Number</FormLabel>
                <FormControl><Input placeholder="+65 9123 4567" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address</FormLabel>
                <FormControl><Input placeholder="john.doe@example.com" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
                control={form.control}
                name="interests"
                render={() => (
                    <FormItem>
                    <div className="mb-4">
                        <FormLabel className="text-base">What is your primary interest?</FormLabel>
                    </div>
                    {interests.map((item) => (
                        <FormField
                        key={item}
                        control={form.control}
                        name="interests"
                        render={({ field }) => {
                            return (
                            <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                <Checkbox
                                    checked={field.value?.includes(item)}
                                    onCheckedChange={(checked) => {
                                    return checked
                                        ? field.onChange([...field.value, item])
                                        : field.onChange(
                                            field.value?.filter(
                                            (value) => value !== item
                                            )
                                        )
                                    }}
                                />
                                </FormControl>
                                <FormLabel className="font-normal">
                                {item}
                                </FormLabel>
                            </FormItem>
                            )
                        }}
                        />
                    ))}
                    <FormMessage />
                    </FormItem>
                )}
            />
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quick Note (Optional)</FormLabel>
                <FormControl>
                  <Textarea placeholder={`Anything you want ${brandName} to know before they call?`} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <p className="text-xs text-center text-muted-foreground pt-4">
             By clicking 'Request Introduction,' your details will be securely shared with {brandName}. A verified specialist will reach out to you within 24 hours. Your information is protected by the Referru Privacy Standard.
          </p>
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Request Introduction
          </Button>
        </form>
      </Form>
    </>
  );
}
