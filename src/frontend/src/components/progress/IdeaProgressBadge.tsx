import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Status } from '../../backend';

interface IdeaProgressBadgeProps {
  status: Status;
  progress: number;
  showProgressBar?: boolean;
}

export default function IdeaProgressBadge({ status, progress, showProgressBar = false }: IdeaProgressBadgeProps) {
  const getStatusConfig = (status: Status) => {
    switch (status) {
      case Status.notStarted:
        return { label: 'Not Started', variant: 'secondary' as const };
      case Status.inProgress:
        return { label: 'In Progress', variant: 'default' as const };
      case Status.blocked:
        return { label: 'Blocked', variant: 'destructive' as const };
      case Status.done:
        return { label: 'Done', variant: 'outline' as const };
      default:
        return { label: 'Unknown', variant: 'secondary' as const };
    }
  };

  const config = getStatusConfig(status);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Badge variant={config.variant}>{config.label}</Badge>
        <span className="text-xs font-medium text-muted-foreground">{progress}%</span>
      </div>
      {showProgressBar && (
        <Progress value={progress} className="h-2" />
      )}
    </div>
  );
}
