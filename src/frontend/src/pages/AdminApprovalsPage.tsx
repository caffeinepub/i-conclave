import { useState } from 'react';
import { useIsCallerAdmin, useListApprovals, useSetApproval, useCanRecoverHost, useRecoverHost, useGrantAdminByEmail } from '../hooks/useQueries';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ApprovalStatus } from '../backend';
import { toast } from 'sonner';
import { Shield, Loader2, CheckCircle, XCircle, Clock, Crown, Mail } from 'lucide-react';

export default function AdminApprovalsPage() {
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: approvals = [], isLoading: approvalsLoading } = useListApprovals();
  const { data: canRecover, isLoading: canRecoverLoading } = useCanRecoverHost();
  const setApproval = useSetApproval();
  const recoverHost = useRecoverHost();
  const grantAdminByEmail = useGrantAdminByEmail();
  const [grantEmail, setGrantEmail] = useState('');

  const handleApprove = async (principal: string) => {
    try {
      await setApproval.mutateAsync({
        user: principal as any,
        status: ApprovalStatus.approved,
      });
      toast.success('User approved successfully');
    } catch (error) {
      console.error('Failed to approve user:', error);
      toast.error('Failed to approve user');
    }
  };

  const handleReject = async (principal: string) => {
    try {
      await setApproval.mutateAsync({
        user: principal as any,
        status: ApprovalStatus.rejected,
      });
      toast.success('User rejected');
    } catch (error) {
      console.error('Failed to reject user:', error);
      toast.error('Failed to reject user');
    }
  };

  const handleRecoverHost = async () => {
    try {
      await recoverHost.mutateAsync();
      toast.success('Host access claimed successfully! You are now the admin.');
    } catch (error: any) {
      console.error('Failed to recover host:', error);
      const errorMessage = error?.message || 'Failed to claim host access';
      toast.error(errorMessage);
    }
  };

  const handleGrantAdminByEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = grantEmail.trim();
    
    if (!trimmedEmail) {
      toast.error('Please enter an email address');
      return;
    }

    try {
      await grantAdminByEmail.mutateAsync(trimmedEmail);
      toast.success(`Admin access granted to account with email: ${trimmedEmail}`);
      setGrantEmail('');
    } catch (error: any) {
      console.error('Failed to grant admin by email:', error);
      const errorMessage = error?.message || '';
      
      if (errorMessage.includes('User not found')) {
        toast.error('No member found with that email. Please ask the user to sign in and add this email to their profile.');
      } else if (errorMessage.includes('Unauthorized')) {
        toast.error('You do not have permission to grant admin access.');
      } else {
        toast.error('Failed to grant admin access. Please try again.');
      }
    }
  };

  if (adminLoading || canRecoverLoading) {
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

  if (!isAdmin) {
    return (
      <main className="flex-1 py-8">
        <div className="container max-w-6xl">
          <Card>
            <CardContent className="py-16 text-center">
              <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="font-semibold text-lg mb-2">Access Denied</h3>
              <p className="text-muted-foreground mb-6">
                You do not have permission to access this page.
              </p>
              {canRecover && (
                <div className="mt-6 p-4 bg-accent/20 rounded-lg border border-accent/40 max-w-md mx-auto">
                  <Crown className="h-8 w-8 mx-auto mb-3 text-accent" />
                  <p className="text-sm text-muted-foreground mb-4">
                    No active admin found. You can claim host access to manage this application.
                  </p>
                  <Button
                    onClick={handleRecoverHost}
                    disabled={recoverHost.isPending}
                    className="gap-2"
                  >
                    {recoverHost.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Claiming Access...
                      </>
                    ) : (
                      <>
                        <Crown className="h-4 w-4" />
                        Claim Host Access
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  const getStatusBadge = (status: ApprovalStatus) => {
    switch (status) {
      case ApprovalStatus.approved:
        return (
          <Badge variant="default" className="gap-1">
            <CheckCircle className="h-3 w-3" />
            Approved
          </Badge>
        );
      case ApprovalStatus.rejected:
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Rejected
          </Badge>
        );
      case ApprovalStatus.pending:
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        );
    }
  };

  return (
    <main className="flex-1 py-8">
      <div className="container max-w-6xl">
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
            <Shield className="h-8 w-8" />
            Member Approvals
          </h1>
          <p className="text-muted-foreground">
            Review and manage membership requests
          </p>
        </div>

        <div className="space-y-6">
          {/* Grant Admin by Email Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Grant Host Access by Email
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGrantAdminByEmail} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="grant-email">Email Address</Label>
                  <Input
                    id="grant-email"
                    type="email"
                    value={grantEmail}
                    onChange={(e) => setGrantEmail(e.target.value)}
                    placeholder="user@example.com"
                    disabled={grantAdminByEmail.isPending}
                  />
                  <p className="text-xs text-muted-foreground">
                    Grant admin access to a member by their email address. The user must have signed in and added this email to their profile.
                  </p>
                </div>
                <Button
                  type="submit"
                  disabled={grantAdminByEmail.isPending}
                  className="gap-2"
                >
                  {grantAdminByEmail.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Granting Access...
                    </>
                  ) : (
                    <>
                      <Crown className="h-4 w-4" />
                      Grant Host Access
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* User Approvals Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Users ({approvals.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {approvalsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : approvals.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No users found</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Principal</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {approvals.map((approval) => (
                        <TableRow key={approval.principal.toString()}>
                          <TableCell className="font-mono text-xs">
                            {approval.principal.toString().slice(0, 20)}...
                          </TableCell>
                          <TableCell>{getStatusBadge(approval.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              {approval.status !== ApprovalStatus.approved && (
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => handleApprove(approval.principal.toString())}
                                  disabled={setApproval.isPending}
                                >
                                  Approve
                                </Button>
                              )}
                              {approval.status !== ApprovalStatus.rejected && (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleReject(approval.principal.toString())}
                                  disabled={setApproval.isPending}
                                >
                                  Reject
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
