import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useIsCallerApproved, useIsCallerAdmin, useRequestApproval } from '../../hooks/useQueries';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ApprovalRequiredBanner() {
  const { identity } = useInternetIdentity();
  const { data: isApproved, isLoading: approvalLoading } = useIsCallerApproved();
  const { data: isAdmin } = useIsCallerAdmin();
  const requestApproval = useRequestApproval();

  const isAuthenticated = !!identity;

  // Don't show banner if not authenticated, still loading, or user is approved/admin
  if (!isAuthenticated || approvalLoading || isApproved || isAdmin) {
    return null;
  }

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
    <div className="container max-w-6xl py-4">
      <Alert variant="default" className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
        <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
        <AlertTitle className="text-amber-900 dark:text-amber-100">Approval Required</AlertTitle>
        <AlertDescription className="text-amber-800 dark:text-amber-200">
          <p className="mb-3">
            Your account is not yet approved. You can view content but cannot create ideas, add comments, or update progress until approved by an administrator.
          </p>
          <Button
            onClick={handleRequestApproval}
            disabled={requestApproval.isPending}
            size="sm"
            variant="outline"
            className="border-amber-600 text-amber-900 hover:bg-amber-100 dark:border-amber-500 dark:text-amber-100 dark:hover:bg-amber-900/30"
          >
            {requestApproval.isPending ? 'Submitting...' : 'Request Approval'}
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
