import { Link } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import IdeaProgressBadge from '../progress/IdeaProgressBadge';
import { useGetMemberProfile } from '../../hooks/useQueries';
import type { Idea } from '../../backend';
import { Clock, User } from 'lucide-react';

interface IdeaCardProps {
  idea: Idea;
  ideaId: string;
}

export default function IdeaCard({ idea, ideaId }: IdeaCardProps) {
  const { data: authorProfile } = useGetMemberProfile(idea.author);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Link to="/ideas/$ideaId" params={{ ideaId }}>
      <Card className="hover:shadow-paper-lg transition-shadow cursor-pointer h-full">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg line-clamp-2">{idea.title}</CardTitle>
            <IdeaProgressBadge status={idea.status} progress={Number(idea.progress)} />
          </div>
          <CardDescription className="line-clamp-2">{idea.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{authorProfile?.name || 'Anonymous'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{formatDate(idea.timestamp)}</span>
            </div>
          </div>
          {idea.tags && idea.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {idea.tags.slice(0, 3).map((tag, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {idea.tags.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{idea.tags.length - 3}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
