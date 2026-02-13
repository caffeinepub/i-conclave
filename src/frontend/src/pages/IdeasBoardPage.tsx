import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetAllIdeas, useIsCallerApproved, useIsCallerAdmin } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import IdeaCard from '../components/ideas/IdeaCard';
import { Plus, Lightbulb, Loader2 } from 'lucide-react';
import type { Idea } from '../backend';
import { Status } from '../backend';
import { toast } from 'sonner';

export default function IdeasBoardPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: ideas = [], isLoading } = useGetAllIdeas();
  const { data: isApproved } = useIsCallerApproved();
  const { data: isAdmin } = useIsCallerAdmin();
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'progress'>('newest');
  const [filterStatus, setFilterStatus] = useState<'all' | Status>('all');

  const isAuthenticated = !!identity;
  const canCreateIdea = isAuthenticated && (isApproved || isAdmin);

  const filteredAndSortedIdeas = ideas
    .filter((idea) => filterStatus === 'all' || idea.status === filterStatus)
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return Number(b.timestamp - a.timestamp);
      } else if (sortBy === 'oldest') {
        return Number(a.timestamp - b.timestamp);
      } else {
        return Number(b.progress) - Number(a.progress);
      }
    });

  const handleCreateClick = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to create an idea');
    } else if (!canCreateIdea) {
      toast.error('You need approval to create ideas');
    } else {
      navigate({ to: '/ideas/new' });
    }
  };

  return (
    <main className="flex-1 py-8">
      <div className="container max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Ideas Board</h1>
            <p className="text-muted-foreground">
              Explore and contribute to our collective vision
            </p>
          </div>
          <Button onClick={handleCreateClick} className="gap-2">
            <Plus className="h-5 w-5" />
            New Idea
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="progress">Most Progress</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value={Status.notStarted}>Not Started</SelectItem>
              <SelectItem value={Status.inProgress}>In Progress</SelectItem>
              <SelectItem value={Status.blocked}>Blocked</SelectItem>
              <SelectItem value={Status.done}>Done</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Ideas Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredAndSortedIdeas.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Lightbulb className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="font-semibold text-lg mb-2">No ideas yet</h3>
              <p className="text-muted-foreground mb-4">
                {filterStatus !== 'all' ? 'No ideas match your filter.' : 'Be the first to share an idea!'}
              </p>
              {canCreateIdea && filterStatus === 'all' && (
                <Button onClick={handleCreateClick} className="gap-2">
                  <Plus className="h-5 w-5" />
                  Create First Idea
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedIdeas.map((idea) => (
              <IdeaCard key={idea.id.toString()} idea={idea} ideaId={idea.id.toString()} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
