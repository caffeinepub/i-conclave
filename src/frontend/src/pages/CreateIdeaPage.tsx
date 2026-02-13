import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCreateIdea, useIsCallerApproved, useIsCallerAdmin } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import TagsInput from '../components/ideas/TagsInput';
import RequireApproved from '../components/auth/RequireApproved';
import { toast } from 'sonner';
import { ArrowLeft, Lightbulb } from 'lucide-react';

export default function CreateIdeaPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: isApproved } = useIsCallerApproved();
  const { data: isAdmin } = useIsCallerAdmin();
  const createIdea = useCreateIdea();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const isAuthenticated = !!identity;
  const canCreate = isAuthenticated && (isApproved || isAdmin);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    if (!description.trim()) {
      toast.error('Please enter a description');
      return;
    }

    try {
      const ideaId = await createIdea.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        tags: tags.length > 0 ? tags : null,
      });
      toast.success('Idea created successfully!');
      navigate({ to: '/ideas/$ideaId', params: { ideaId: ideaId.toString() } });
    } catch (error: any) {
      console.error('Failed to create idea:', error);
      if (error.message?.includes('Unauthorized')) {
        toast.error('You need approval to create ideas');
      } else {
        toast.error('Failed to create idea. Please try again.');
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="flex-1 py-8">
        <div className="container max-w-2xl">
          <Card>
            <CardContent className="py-16 text-center">
              <Lightbulb className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="font-semibold text-lg mb-2">Sign in required</h3>
              <p className="text-muted-foreground mb-4">
                Please sign in to create and share your ideas.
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
      <div className="container max-w-2xl space-y-6">
        <Button variant="ghost" onClick={() => navigate({ to: '/ideas' })} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Ideas
        </Button>

        <RequireApproved fallbackMessage="You need approval to create ideas">
          <Card className="shadow-paper-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-display flex items-center gap-2">
                <Lightbulb className="h-6 w-6" />
                Share Your Idea
              </CardTitle>
              <CardDescription>
                Contribute your creative vision to the I Conclave event
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your idea a compelling title"
                    disabled={createIdea.isPending}
                    maxLength={100}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your idea in detail. What makes it special? How will it enhance the event?"
                    rows={8}
                    disabled={createIdea.isPending}
                    className="resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Tags (optional)</Label>
                  <TagsInput tags={tags} onChange={setTags} disabled={createIdea.isPending} />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate({ to: '/ideas' })}
                    disabled={createIdea.isPending}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createIdea.isPending || !title.trim() || !description.trim()}
                    className="flex-1"
                  >
                    {createIdea.isPending ? 'Creating...' : 'Create Idea'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </RequireApproved>
      </div>
    </main>
  );
}
