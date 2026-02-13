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
        className="relative py-20 md:py-32 bg-cover bg-center"
        style={{ backgroundImage: 'url(/assets/generated/ic-hero-bg.dim_1920x1080.png)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6 animate-fade-in">
            <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight">
              Welcome to I Conclave
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              A collaborative space for our event management team to share ideas, track progress, and build something extraordinary together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button size="lg" onClick={() => navigate({ to: '/ideas' })} className="gap-2">
                Explore Ideas
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate({ to: '/ideas/new' })}>
                Share Your Idea
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="japanese-divider my-12" />

      {/* Features Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Collaborate & Create
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to bring your event ideas to life
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="shadow-paper">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Lightbulb className="h-6 w-6 text-accent" />
                </div>
                <CardTitle>Share Ideas</CardTitle>
                <CardDescription>
                  Post your creative concepts and event proposals for the team to explore
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="shadow-paper">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <MessageSquare className="h-6 w-6 text-accent" />
                </div>
                <CardTitle>Discuss Together</CardTitle>
                <CardDescription>
                  Comment on ideas, provide feedback, and collaborate with your teammates
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="shadow-paper">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-accent" />
                </div>
                <CardTitle>Track Progress</CardTitle>
                <CardDescription>
                  Monitor the status and completion of each idea from concept to reality
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-accent/5">
        <div className="container">
          <Card className="max-w-3xl mx-auto shadow-paper-lg">
            <CardContent className="pt-8 pb-8 text-center space-y-4">
              <h2 className="font-display text-2xl md:text-3xl font-bold">
                Ready to Get Started?
              </h2>
              <p className="text-muted-foreground">
                Join the conversation and help shape the future of I Conclave
              </p>
              <Button size="lg" onClick={() => navigate({ to: '/ideas' })} className="gap-2">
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
