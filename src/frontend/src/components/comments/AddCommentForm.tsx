import { useState } from 'react';
import { useAddComment } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import RequireApproved from '../auth/RequireApproved';
import { toast } from 'sonner';
import { Send } from 'lucide-react';

interface AddCommentFormProps {
  ideaId: string;
}

export default function AddCommentForm({ ideaId }: AddCommentFormProps) {
  const { identity } = useInternetIdentity();
  const addComment = useAddComment();
  const [content, setContent] = useState('');

  const isAuthenticated = !!identity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    try {
      await addComment.mutateAsync({ ideaId, content: content.trim() });
      setContent('');
      toast.success('Comment added successfully');
    } catch (error: any) {
      console.error('Failed to add comment:', error);
      if (error.message?.includes('Unauthorized')) {
        toast.error('You need approval to add comments');
      } else {
        toast.error('Failed to add comment');
      }
    }
  };

  return (
    <RequireApproved fallbackMessage="You need approval to add comments">
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your thoughts..."
              rows={3}
              disabled={addComment.isPending}
              className="resize-none"
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={addComment.isPending || !content.trim()} size="sm" className="gap-2">
                <Send className="h-4 w-4" />
                {addComment.isPending ? 'Posting...' : 'Post Comment'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </RequireApproved>
  );
}
