
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowRight, Zap, ShieldCheck, TrendingUp, Users, Award, Briefcase, HelpCircle } from 'lucide-react';
import { AppHeader } from '@/components/app/app-header';
import { AppFooter } from '@/components/app/app-footer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 bg-primary/5">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16 items-center">
              <div className="space-y-6">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline text-primary">
                  Turn Your Professional Network into a High-Yield Asset.
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Join a private, vetted network of industry professionals who monetize their trusted relationships. No content creation, no "influencing"—just high-value referrals.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/dashboard">
                    <Button size="lg">
                      Apply to Become a Partner <ArrowRight className="ml-2" />
                    </Button>
                  </Link>
                   <Link href="/#how-it-works">
                    <Button size="lg" variant="outline">
                      See How It Works
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="hidden lg:block">
                 <img
                  src="https://picsum.photos/seed/referru-professional/600/400"
                  alt="Professionals in a meeting"
                  width={600}
                  height={400}
                  className="mx-auto aspect-video overflow-hidden rounded-xl object-cover"
                  data-ai-hint="professional business meeting"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Philosophy Section */}
        <section id="philosophy" className="w-full py-16 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="grid gap-10 lg:grid-cols-2 items-center">
                <div>
                    <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm mb-4">Our Philosophy</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">For the Trusted Advisor, Not the Influencer.</h2>
                    <p className="mt-4 text-muted-foreground text-lg max-w-3xl">
                       You've spent decades building trust within your professional and personal networks. Referru gives you a professional framework to connect that trust with top-tier services, ensuring your network is served and your expertise is rewarded. We believe real influence comes from experience, not follower counts.
                    </p>
                </div>
                <div className="flex justify-center">
                    <img
                        src="https://picsum.photos/seed/referru-advisor/550/310"
                        alt="A trusted advisor meeting with a client"
                        width={550}
                        height={310}
                        className="rounded-xl object-cover"
                        data-ai-hint="trusted advisor handshake"
                    />
                </div>
            </div>
          </div>
        </section>
        

        {/* Transparent Earnings Section */}
        <section id="how-it-works" className="w-full py-16 md:py-24 bg-primary/5">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">Transparent Earnings</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">A Professional Framework for Compensation</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Our unique model ensures you're compensated for the quality of your referral, aligning your success with the success of our sales team.
              </p>
            </div>
            <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-3">
              <Card className="text-center">
                <CardHeader>
                    <Users className="text-primary h-10 w-10 mx-auto mb-2" />
                    <CardTitle>1. The Referral</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Share a vetted service with a contact in your network through your private Partner Dashboard.</p>
                </CardContent>
              </Card>
              <Card className="text-center">
                 <CardHeader>
                    <Briefcase className="text-primary h-10 w-10 mx-auto mb-2" />
                    <CardTitle>2. The Commitment</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">A professional salesperson pays a **$10 fee** for a qualified appointment with your lead, showing their commitment.</p>
                </CardContent>
              </Card>
              <Card className="text-center">
                 <CardHeader>
                    <Award className="text-primary h-10 w-10 mx-auto mb-2" />
                    <CardTitle>3. The Result</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">You earn a **$200 commission** plus potential **Loyalty Dividends** on every successful sale.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Triple-Gate Section */}
         <section id="quality" className="w-full py-16 md:py-24">
          <div className="container px-4 md:px-6">
             <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">An Exclusive Network</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">The Triple-Gate Vetting Process</h2>
                 <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
                    Our quality is our bond. Every partner is approved through a system that verifies expertise, professionalism, and product knowledge.
                </p>
             </div>
            <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-3">
                <div className="grid gap-1 text-center">
                    <Zap className="text-primary h-8 w-8 mb-2 mx-auto" />
                    <h3 className="text-lg font-bold">Brand Knowledge Quiz</h3>
                    <p className="text-sm text-muted-foreground">Master the details of the brands you represent to ensure you can refer with confidence.</p>
                </div>
                 <div className="grid gap-1 text-center">
                    <ShieldCheck className="text-primary h-8 w-8 mb-2 mx-auto" />
                    <h3 className="text-lg font-bold">Professional Vetting</h3>
                    <p className="text-sm text-muted-foreground">We verify every partner's professional background via LinkedIn to maintain a network of experts.</p>
                </div>
                 <div className="grid gap-1 text-center">
                    <TrendingUp className="text-primary h-8 w-8 mb-2 mx-auto" />
                    <h3 className="text-lg font-bold">Customer Qualifier</h3>
                    <p className="text-sm text-muted-foreground">Past customers of a brand can unlock VIP status and earn loyalty dividends on their referrals.</p>
                </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="w-full py-16 md:py-24 bg-primary/5">
            <div className="container px-4 md:px-6 max-w-4xl">
                 <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <HelpCircle className="text-primary h-10 w-10" />
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Frequently Asked Questions</h2>
                </div>
                <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="item-1">
                        <AccordionTrigger className="text-lg">Is this a multi-level marketing (MLM) or pyramid scheme?</AccordionTrigger>
                        <AccordionContent className="text-base text-muted-foreground">
                        Absolutely not. Referru is a performance-based B2B marketing platform. You are an independent partner earning a commission for a direct action: a qualified referral that leads to a sale. There is no "downline" and you are never required to recruit others or purchase products.
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2">
                        <AccordionTrigger className="text-lg">How much time does this take?</AccordionTrigger>
                        <AccordionContent className="text-base text-muted-foreground">
                        This is designed to be a passive income opportunity that fits into your existing professional life. You refer when a natural conversation arises. There are no quotas or time commitments. The platform provides all the tools you need to make a referral in under a minute.
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-3">
                        <AccordionTrigger className="text-lg">How do I get paid?</AccordionTrigger>
                        <AccordionContent className="text-base text-muted-foreground">
                        All earnings are tracked in real-time in your secure Referru Wallet, which you can access from your Partner Dashboard. You can see pending fees, cleared commissions, and your total pipeline value. Payouts are made on a regular monthly schedule directly to your connected bank account.
                        </AccordionContent>
                    </AccordionItem>
                     <AccordionItem value="item-4">
                        <AccordionTrigger className="text-lg">Do I have to "sell" to my friends and colleagues?</AccordionTrigger>
                        <AccordionContent className="text-base text-muted-foreground">
                        No. Your role is to make a trusted introduction. The platform provides you with pre-written, professional blurbs to make the referral feel natural and helpful. From there, a dedicated salesperson from the brand takes over the sales process. You are the connector, not the closer.
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </section>


        {/* CTA Section */}
        <section id="join" className="w-full py-16 md:py-24">
          <div className="container flex flex-col items-center gap-4 px-4 text-center md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
              Ready to Monetize Your Professional Capital?
            </h2>
            <p className="max-w-2xl mx-auto text-muted-foreground">
              Apply to join our exclusive network of professional partners and start turning your trusted relationships into a meaningful revenue stream.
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

    