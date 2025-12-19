'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppHeader } from '@/components/app/app-header';
import { AppFooter } from '@/components/app/app-footer';
import { CheckCircle, XCircle, ShieldCheck, DollarSign } from 'lucide-react';

export default function CaseStudyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 bg-primary/5">
          <div className="container px-4 md:px-6 text-center">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline text-primary">
                Case Study: Why Referru Wins Where Groupon Lost
              </h1>
              <p className="mt-6 text-muted-foreground md:text-xl">
                Groupon's model was loved by consumers but failed businesses by attracting margin-hunting deal seekers. Referru fixes the model by replacing the "open coupon" with a verifiable, trust-based "Social Token."
              </p>
            </div>
          </div>
        </section>

        {/* Comparison Section */}
        <section id="comparison" className="w-full py-16 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">The Architectural Difference</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
                You’re right to see the comparison to Groupon—but our "one token" referral model is much more robust. By linking every lead to a vetted professional identity, we've created a high-trust, high-margin marketplace that Groupon’s anonymous model could never sustain. Our platform is built on an entirely different foundation: accountability, not anonymity.
              </p>
            </div>
            <Card>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[200px]">Feature</TableHead>
                            <TableHead className="text-destructive">Groupon (The Old Way)</TableHead>
                            <TableHead className="text-primary">Referru (The Fintech Way)</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell className="font-semibold">User Quality</TableCell>
                            <TableCell className="flex items-center gap-2">
                                <XCircle className="text-destructive" /> Anonymous bargain hunters
                            </TableCell>
                            <TableCell className="flex items-center gap-2">
                                <CheckCircle className="text-primary" /> Vetted Professionals & "Aunts"
                            </TableCell>
                        </TableRow>
                         <TableRow>
                            <TableCell className="font-semibold">Business Cost</TableCell>
                            <TableCell className="flex items-center gap-2">
                                <XCircle className="text-destructive" /> High upfront discount + 50% fee
                            </TableCell>
                            <TableCell className="flex items-center gap-2">
                                <CheckCircle className="text-primary" /> Small validation fee + Success-only commission
                            </TableCell>
                        </TableRow>
                         <TableRow>
                            <TableCell className="font-semibold">Lead Integrity</TableCell>
                            <TableCell className="flex items-center gap-2">
                                <XCircle className="text-destructive" /> High abuse/fraud potential
                            </TableCell>
                            <TableCell className="flex items-center gap-2">
                                <CheckCircle className="text-primary" /> Single-use token linked to partner reputation
                            </TableCell>
                        </TableRow>
                         <TableRow>
                            <TableCell className="font-semibold">Incentive</TableCell>
                            <TableCell className="flex items-center gap-2">
                                <XCircle className="text-destructive" /> Price-driven
                            </TableCell>
                            <TableCell className="flex items-center gap-2">
                                <CheckCircle className="text-primary" /> Relationship-driven (Loyalty & Trust)
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </Card>
          </div>
        </section>

        {/* The Moat Section */}
        <section id="moat" className="w-full py-16 md:py-24 bg-primary/5">
            <div className="container grid items-center gap-6 px-4 md:px-6 lg:grid-cols-2 lg:gap-10">
                <div className="space-y-4">
                    <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">Our Defensible Moat</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">The "Single-Use Social Token"</h2>
                    <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed">
                        By linking every referral to a specific Partner and a specific Lead ID in our Firestore ledger, we create a closed-loop system that Groupon never had. This isn't just a feature; it's our core architectural advantage.
                    </p>
                    <ul className="grid gap-4">
                        <li className="flex items-start gap-3">
                            <ShieldCheck className="mt-1 h-6 w-6 text-primary" />
                            <div>
                                <h3 className="font-semibold">For the Brand</h3>
                                <p className="text-muted-foreground">You only pay when a real, qualified human shows up. No more paying for fraudulent clicks or low-intent coupon hunters.</p>
                            </div>
                        </li>
                         <li className="flex items-start gap-3">
                            <DollarSign className="mt-1 h-6 w-6 text-primary" />
                             <div>
                                <h3 className="font-semibold">For the Partner</h3>
                                <p className="text-muted-foreground">Your reputation is protected. You aren't spamming deals; you're providing a valuable, concierge-level introduction.</p>
                            </div>
                        </li>
                    </ul>
                </div>
                 <div className="flex justify-center">
                    <img
                        src="https://picsum.photos/seed/referru-token/550/550"
                        alt="A digital token representing trust"
                        width="550"
                        height="550"
                        className="mx-auto aspect-square overflow-hidden rounded-xl object-cover"
                        data-ai-hint="digital token secure"
                    />
                </div>
            </div>
        </section>

        {/* CTA Section */}
        <section id="join" className="w-full py-16 md:py-24">
          <div className="container flex flex-col items-center gap-4 px-4 text-center md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
              Ready to Build on a Better Model?
            </h2>
            <p className="max-w-2xl mx-auto text-muted-foreground">
              Join our exclusive network of brands and professional partners who understand that trust is the ultimate currency.
            </p>
            <Link href="/dashboard" className="mt-4">
              <Button size="lg">Apply to the Partner Program</Button>
            </Link>
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}
