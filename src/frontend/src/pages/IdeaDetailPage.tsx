import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetIdea, useGetComments, useGetMemberProfile } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import IdeaProgressBadge from '../components/progress/IdeaProgressBadge';
import UpdateProgressForm from '../components/progress/UpdateProgressForm';
import CommentsList from '../components/comments/CommentsList';
import AddCommentForm from '../components/comments/AddCommentForm';
import { ArrowLeft, User, Clock, Loader2 } from 'lucide-react';

export default function IdeaDetailPage() {
  const { ideaId } = useParams({ from: '/ideas/$ideaId' });
  const navigate = useNavigate();
  const { data: idea, isLoading: ideaLoading } = useGetIdea(ideaId);
  const { data: comments = [], isLoading: commentsLoading } = useGetComments(ideaId);
  const { data: authorProfile } = useGetMemberProfile(idea?.author || null);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (ideaLoading) {
    return (
      <main className="flex-1 py-8">
        <div className="container max-w-4xl">
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </div>
      </main>
    );
  }

  if (!idea) {
    return (
      <main className="flex-1 py-8">
        <div className="container max-w-4xl">
          <Card>
            <CardContent className="py-16 text-center">
              <h3 className="font-semibold text-lg mb-2">Idea not found</h3>
              <p className="text-muted-foreground mb-4">
                The idea you're looking for doesn't exist.
              </p>
              <Button onClick={() => navigate({ to: '/ideas' })}>
                Back to Ideas Board
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 py-8">
      <div className="container max-w-4xl space-y-6">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => navigate({ to: '/ideas' })} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Ideas
        </Button>

        {/* Idea Details */}
        <Card className="shadow-paper-lg">
          <CardHeader>
            <div className="space-y-4">
              <CardTitle className="text-2xl md:text-3xl font-display">{idea.title}</CardTitle>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>{authorProfile?.name || 'Anonymous'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{formatDate(idea.timestamp)}</span>
                </div>
              </div>
              <IdeaProgressBadge 
                status={idea.status} 
                progress={Number(idea.progress)} 
                showProgressBar 
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {idea.description}
              </p>
            </div>
            {idea.tags && idea.tags.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {idea.tags.map((tag, idx) => (
                    <Badge key={idx} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Progress Update */}
        <UpdateProgressForm 
          ideaId={ideaId} 
          currentStatus={idea.status} 
          currentProgress={Number(idea.progress)} 
        />

        <Separator />

        {/* Comments Section */}
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold">
            Comments ({comments.length})
          </h2>
          <AddCommentForm ideaId={ideaId} />
          {commentsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <CommentsList comments={comments} />
          )}
        </div>
      </div>
    </main>
  );
}
