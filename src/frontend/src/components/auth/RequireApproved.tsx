import { ReactNode } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useIsCallerApproved, useIsCallerAdmin, useRequestApproval } from '../../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

interface RequireApprovedProps {
  children: ReactNode;
  fallbackMessage?: string;
}

export default function RequireApproved({ children, fallbackMessage = 'You need approval to perform this action' }: RequireApprovedProps) {
  const { identity } = useInternetIdentity();
  const { data: isApproved, isLoading: approvalLoading } = useIsCallerApproved();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const requestApproval = useRequestApproval();

  const isAuthenticated = !!identity;
  const isLoading = approvalLoading || adminLoading;

  // Show loading state
  if (isLoading) {
    return null;
  }

  // Not authenticated - show sign in message
  if (!isAuthenticated) {
    return (
      <Card>
        <CardContent className="py-6 text-center text-muted-foreground">
          <p className="text-sm">Sign in to access this feature</p>
        </CardContent>
      </Card>
    );
  }

  // Authenticated but not approved and not admin - show approval required
  if (!isApproved && !isAdmin) {
    const handleRequestApproval = async () => {
      try {
        await requestApproval.mutateAsync();
        toast.success('Approval request submitted successfully');
      } catch (error: any) {
        console.error('Failed to request approval:', error);
        if (error.message?.includes('already requested')) {
          toast.info('You have already requested approval');
        } else {
          toast.error('Failed to submit approval request');
        }
      }
    };

    return (
      <Card>
        <CardContent className="py-8 text-center">
          <ShieldAlert className="h-12 w-12 mx-auto mb-4 text-amber-500 opacity-70" />
          <h3 className="font-semibold text-lg mb-2">Approval Required</h3>
          <p className="text-muted-foreground mb-4 text-sm">
            {fallbackMessage}
          </p>
          <Button
            onClick={handleRequestApproval}
            disabled={requestApproval.isPending}
            size="sm"
          >
            {requestApproval.isPending ? 'Submitting...' : 'Request Approval'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Approved or admin - render children
  return <>{children}</>;
}
