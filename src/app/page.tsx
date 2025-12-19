
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowRight, Zap, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { AppHeader } from '@/components/app/app-header';
import { AppFooter } from '@/components/app/app-footer';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 bg-primary/5">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16 items-center">
              <div className="space-y-4">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline text-primary">
                  The No-Risk Referral Engine for Your Brand.
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Tired of paying for marketing campaigns with questionable ROI? At Referru, we believe you should only pay for performance. We've flipped the traditional model on its head.
                </p>
                <Link href="/dashboard">
                  <Button size="lg">
                    Become a Partner <ArrowRight className="ml-2" />
                  </Button>
                </Link>
              </div>
              <div className="hidden lg:block">
                 <img
                  src="https://picsum.photos/seed/referru-hero/600/400"
                  alt="Abstract representation of network connections"
                  width={600}
                  height={400}
                  className="mx-auto aspect-video overflow-hidden rounded-xl object-cover"
                  data-ai-hint="professional network connections"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-16 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">Key Features</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">How the Referru Model Works</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                We've aligned marketing and sales incentives, ensuring you only pay for results.
              </p>
            </div>
            <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-3">
              <div className="grid gap-1">
                <Users className="text-primary h-8 w-8 mb-2" />
                <h3 className="text-lg font-bold">Partners Generate Qualified Leads</h3>
                <p className="text-sm text-muted-foreground">Our network of vetted partners markets your brand and delivers high-intent leads that meet your specific criteria.</p>
              </div>
              <div className="grid gap-1">
                <Zap className="text-primary h-8 w-8 mb-2" />
                <h3 className="text-lg font-bold">Sales Teams Pay for Appointments</h3>
                <p className="text-sm text-muted-foreground">Your salespeople pay a small fee for each qualified appointment, giving them a direct stake in the outcome. Your company pays nothing for the lead.</p>
              </div>
              <div className="grid gap-1">
                <ShieldCheck className="text-primary h-8 w-8 mb-2" />
                <h3 className="text-lg font-bold">Brands Pay Only for Sales</h3>
                <p className="text-sm text-muted-foreground">Only when a qualified lead converts into a confirmed sale does your company pay the commission, guaranteeing a positive ROI.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Why Partner Section */}
         <section id="why-partner" className="w-full py-16 md:py-24 bg-primary/5">
          <div className="container px-4 md:px-6">
             <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Why Partner with Referru?</h2>
             </div>
            <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl">
                <Card>
                    <CardHeader>
                        <CardTitle>Zero Upfront Risk</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">You don't spend a single marketing dollar on lead generation. You only pay for a completed sale, ensuring a guaranteed ROI on your acquisition costs.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Motivated Sales Team</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Your salespeople have skin in the game. By paying for their own qualified leads, they are directly incentivized to close deals and maximize their own earnings.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Full Transparency</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Our platform provides real-time tracking from the moment a lead is created to the final sale. You have complete visibility into every stage of the funnel.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Scalable & Efficient</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Tap into a vast network of partners who are constantly working to bring you the best leads. Scale your growth with a pay-for-performance model.</p>
                    </CardContent>
                </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="join" className="w-full py-16 md:py-24">
          <div className="container flex flex-col items-center gap-4 px-4 text-center md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
              Ready to Transform Your Lead Generation?
            </h2>
            <p className="max-w-2xl mx-auto text-muted-foreground">
              Join the platform that aligns marketing and sales incentives, and only pay for results.
            </p>
            <Link href="/dashboard" className="mt-4">
              <Button size="lg">Get Started Now</Button>
            </Link>
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}
