'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AppHeader } from '@/components/app/app-header';
import { AppFooter } from '@/components/app/app-footer';
import { Layers, DollarSign, ShieldCheck, ArrowRight } from 'lucide-react';

export default function AgencyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 bg-primary/5">
          <div className="container px-4 md:px-6 text-center">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline text-primary">
                Stop Spending Client Budgets. Start Earning Agency Profits.
              </h1>
              <p className="mt-6 text-muted-foreground md:text-xl">
                Referru is the "Performance Layer" for your agency. Onboard your entire client roster to a zero-risk marketing channel, eliminate their ad spend, and generate a new, high-margin revenue stream for your business.
              </p>
              <div className="mt-8">
                <Link href="/dashboard">
                  <Button size="lg">
                    Join the Agency Partner Program
                    <ArrowRight className="ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* The Agency Multiplier Section */}
        <section id="multiplier" className="w-full py-16 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">The Agency Multiplier Effect</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
                Referru was built for the agency model. Instead of managing one-off affiliate programs, you get a unified platform to multiply your impact and your earnings across your entire client portfolio.
              </p>
            </div>
            <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-3">
              <Card className="text-center">
                <CardHeader>
                    <ShieldCheck className="text-primary h-10 w-10 mx-auto mb-2" />
                    <CardTitle>Zero Client Risk</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Onboard clients to a channel where they only pay for confirmed sales, not clicks or impressions. You become the hero who saved their marketing budget.</p>
                </CardContent>
              </Card>
              <Card className="text-center">
                 <CardHeader>
                    <DollarSign className="text-primary h-10 w-10 mx-auto mb-2" />
                    <CardTitle>New Agency Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Earn a "Master Referrer" commission on every single lead and sale generated across your entire client portfolio. Turn your agency from a service provider into a profit-sharer.</p>
                </CardContent>
              </Card>
              <Card className="text-center">
                 <CardHeader>
                    <Layers className="text-primary h-10 w-10 mx-auto mb-2" />
                    <CardTitle>Unified Dashboard</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Manage all your client campaigns from a single dashboard. Track performance, manage payouts, and scale your referral operations effortlessly.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="w-full py-16 md:py-24 bg-primary/5">
            <div className="container grid items-center gap-6 px-4 md:px-6 lg:grid-cols-2 lg:gap-10">
                <div className="space-y-4">
                    <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">The Playbook</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">From Service Provider to Profit Center</h2>
                    <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed">
                        Integrate Referru as your performance marketing arm. Use our vetted network of partners to generate high-intent leads for your clients without touching their ad budget.
                    </p>
                    <ul className="grid gap-4">
                        <li className="flex items-start gap-3">
                            <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                            <div>
                                <h3 className="font-semibold">Onboard Your Portfolio</h3>
                                <p className="text-muted-foreground">Easily add your clients to the Referru platform under your agency account.</p>
                            </div>
                        </li>
                         <li className="flex items-start gap-3">
                            <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                             <div>
                                <h3 className="font-semibold">Leverage Our Network</h3>
                                <p className="text-muted-foreground">Tap into our existing network of professional partners to generate leads for your clients from day one.</p>
                            </div>
                        </li>
                         <li className="flex items-start gap-3">
                           <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                             <div>
                                <h3 className="font-semibold">Track and Scale</h3>
                                <p className="text-muted-foreground">Monitor client ROI and your agency's commission in a unified dashboard. Prove your value and scale what works.</p>
                            </div>
                        </li>
                    </ul>
                </div>
                 <div className="flex justify-center">
                    <img
                        src="https://picsum.photos/seed/referru-agency/550/550"
                        alt="A dashboard showing growth charts"
                        width="550"
                        height="550"
                        className="mx-auto aspect-square overflow-hidden rounded-xl object-cover"
                        data-ai-hint="digital dashboard growth"
                    />
                </div>
            </div>
        </section>

        {/* CTA Section */}
        <section id="join-agency" className="w-full py-16 md:py-24">
          <div className="container flex flex-col items-center gap-4 px-4 text-center md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
              Ready to Multiply Your Agency's Value?
            </h2>
            <p className="max-w-2xl mx-auto text-muted-foreground">
              Apply to become an official Referru Agency Partner and start building a new, performance-based revenue stream today.
            </p>
            <Link href="/dashboard" className="mt-4">
              <Button size="lg">Become an Agency Partner</Button>
            </Link>
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}
