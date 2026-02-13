import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Lightbulb, MessageSquare, TrendingUp, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section 
        className="relative py-24 md:py-40 bg-cover bg-center corner-motif-tl corner-motif-br overflow-hidden"
        style={{ backgroundImage: 'url(/assets/generated/ic-hero-bg-clean.dim_1920x1080.png)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-8 animate-fade-in">
            <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-tight">
              Welcome to I Conclave
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              A collaborative space for our event management team to share ideas, track progress, and build something extraordinary together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
              <Button size="lg" onClick={() => navigate({ to: '/ideas' })} className="gap-2 shadow-minimal">
                Explore Ideas
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate({ to: '/ideas/new' })} className="shadow-minimal">
                Share Your Idea
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="japanese-divider my-16" />

      {/* Features Section */}
      <section className="py-20 md:py-32 seigaiha-pattern">
        <div className="container relative z-10">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display text-4xl md:text-5xl font-bold">
              Collaborate & Create
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Everything you need to bring your event ideas to life
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="shadow-paper border-border/50 hover:shadow-paper-lg transition-shadow duration-300">
              <CardHeader className="space-y-4">
                <div className="h-14 w-14 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Lightbulb className="h-7 w-7 text-accent" />
                </div>
                <CardTitle className="font-display text-xl">Share Ideas</CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Post your creative concepts and event proposals for the team to explore
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="shadow-paper border-border/50 hover:shadow-paper-lg transition-shadow duration-300">
              <CardHeader className="space-y-4">
                <div className="h-14 w-14 rounded-xl bg-accent/10 flex items-center justify-center">
                  <MessageSquare className="h-7 w-7 text-accent" />
                </div>
                <CardTitle className="font-display text-xl">Discuss Together</CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Comment on ideas, provide feedback, and collaborate with your teammates
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="shadow-paper border-border/50 hover:shadow-paper-lg transition-shadow duration-300">
              <CardHeader className="space-y-4">
                <div className="h-14 w-14 rounded-xl bg-accent/10 flex items-center justify-center">
                  <TrendingUp className="h-7 w-7 text-accent" />
                </div>
                <CardTitle className="font-display text-xl">Track Progress</CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Monitor the status and completion of each idea from concept to reality
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-secondary/30">
        <div className="container">
          <Card className="max-w-3xl mx-auto shadow-paper-lg border-border/50">
            <CardContent className="pt-12 pb-12 text-center space-y-6">
              <h2 className="font-display text-3xl md:text-4xl font-bold">
                Ready to Get Started?
              </h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                Join the conversation and help shape the future of I Conclave
              </p>
              <Button size="lg" onClick={() => navigate({ to: '/ideas' })} className="gap-2 shadow-minimal mt-4">
                View Ideas Board
                <ArrowRight className="h-5 w-5" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
