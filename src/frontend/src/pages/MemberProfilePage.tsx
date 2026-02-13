import { useParams, Link } from '@tanstack/react-router';
import { useGetMemberProfile, useGetMemberIdeas } from '../hooks/useQueries';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import IdeaCard from '../components/ideas/IdeaCard';
import { User, Lightbulb, Loader2 } from 'lucide-react';

export default function MemberProfilePage() {
  const { principal } = useParams({ from: '/members/$principal' });
  const { data: profile, isLoading: profileLoading } = useGetMemberProfile(principal as any);
  const { data: ideas = [], isLoading: ideasLoading } = useGetMemberIdeas(principal as any);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = profile?.name || 'Unnamed Member';

  if (profileLoading) {
    return (
      <main className="flex-1 py-8">
        <div className="container max-w-6xl">
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 py-8">
      <div className="container max-w-6xl space-y-6">
        {/* Profile Header */}
        <Card className="shadow-paper-lg">
          <CardContent className="pt-6">
            <div className="flex items-start gap-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-2xl">
                  {profile?.name ? getInitials(profile.name) : <User className="h-10 w-10" />}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h1 className="font-display text-3xl font-bold mb-2">{displayName}</h1>
                <p className="text-sm text-muted-foreground font-mono break-all mb-3">
                  {principal}
                </p>
                {profile?.bio && (
                  <p className="text-muted-foreground">{profile.bio}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Separator />

        {/* Member's Ideas */}
        <div>
          <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
            <Lightbulb className="h-6 w-6" />
            Ideas ({ideas.length})
          </h2>

          {ideasLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : ideas.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Lightbulb className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="font-semibold text-lg mb-2">No ideas yet</h3>
                <p className="text-muted-foreground">
                  This member hasn't shared any ideas yet.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ideas.map((idea) => (
                <IdeaCard key={idea.id.toString()} idea={idea} ideaId={idea.id.toString()} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
