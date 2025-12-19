'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AppHeader } from '@/components/app/app-header';
import { AppFooter } from '@/components/app/app-footer';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LeadSubmissionForm } from '@/components/app/lead-submission-form';

// Mock data - in a real app, this would be fetched from Firestore
const mockPartner = {
  name: 'Mary Smith',
  title: 'Senior HR Consultant',
  photoUrl: 'https://i.pravatar.cc/150?u=marysmith',
};
const mockBrand = {
  name: 'Rainbow Cleaning Systems',
  interests: ['Air Purification', 'Deep Cleaning', 'Health/Allergies'],
};
const mockCampaign = {
    id: 'campaign_abc_123',
    brandId: 'brand_xyz_789'
}


export default function BioCardPage() {
  const params = useParams();
  const partnerId = params.partnerId as string;
//   const campaignId = params.campaignId as string; // Ready for when we fetch dynamic data

  return (
    <div className="flex flex-col min-h-screen bg-secondary/30">
      <AppHeader />
      <main className="flex-1 py-12 md:py-24 flex items-center justify-center">
        <Card className="w-full max-w-2xl mx-4">
          <CardHeader className="text-center items-center">
            <Avatar className="w-24 h-24 mb-4 border-4 border-primary/20">
                <AvatarImage src={mockPartner.photoUrl} alt={mockPartner.name} />
                <AvatarFallback>{mockPartner.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <p className="text-sm text-muted-foreground">An introduction from</p>
            <h2 className="text-2xl font-bold">{mockPartner.name}</h2>
            <p className="text-primary font-medium">{mockPartner.title}</p>
            <CardTitle className="pt-6">
                Connecting you with {mockBrand.name}
            </CardTitle>
            <CardDescription className="max-w-md">
                I've personally vetted this team for my network. I'm connecting you because they specialize in what you're looking for.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LeadSubmissionForm 
                partnerId={partnerId} 
                campaignId={mockCampaign.id}
                brandId={mockCampaign.brandId}
                brandName={mockBrand.name}
                interests={mockBrand.interests}
            />
          </CardContent>
        </Card>
      </main>
      <AppFooter />
    </div>
  );
}
