import { useState } from 'react';
import { useUpdateProgress } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import RequireApproved from '../auth/RequireApproved';
import { Status } from '../../backend';
import { toast } from 'sonner';
import { TrendingUp } from 'lucide-react';

interface UpdateProgressFormProps {
  ideaId: string;
  currentStatus: Status;
  currentProgress: number;
}

export default function UpdateProgressForm({ ideaId, currentStatus, currentProgress }: UpdateProgressFormProps) {
  const { identity } = useInternetIdentity();
  const updateProgress = useUpdateProgress();
  const [status, setStatus] = useState<Status>(currentStatus);
  const [progress, setProgress] = useState(currentProgress.toString());

  const isAuthenticated = !!identity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const progressNum = parseInt(progress, 10);
    if (isNaN(progressNum) || progressNum < 0 || progressNum > 100) {
      toast.error('Progress must be between 0 and 100');
      return;
    }

    try {
      await updateProgress.mutateAsync({
        ideaId,
        status,
        progress: BigInt(progressNum),
      });
      toast.success('Progress updated successfully');
    } catch (error: any) {
      console.error('Failed to update progress:', error);
      if (error.message?.includes('Unauthorized')) {
        toast.error('You need approval to update progress');
      } else {
        toast.error('Failed to update progress');
      }
    }
  };

  return (
    <RequireApproved fallbackMessage="You need approval to update progress">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Update Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={(value) => setStatus(value as Status)}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Status.notStarted}>Not Started</SelectItem>
                  <SelectItem value={Status.inProgress}>In Progress</SelectItem>
                  <SelectItem value={Status.blocked}>Blocked</SelectItem>
                  <SelectItem value={Status.done}>Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="progress">Progress (%)</Label>
              <Input
                id="progress"
                type="number"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                disabled={updateProgress.isPending}
              />
            </div>
            <Button type="submit" className="w-full" disabled={updateProgress.isPending}>
              {updateProgress.isPending ? 'Updating...' : 'Update Progress'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </RequireApproved>
  );
}
