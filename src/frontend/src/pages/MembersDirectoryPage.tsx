import { Link } from '@tanstack/react-router';
import { useListApprovals, useGetMemberProfile } from '../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Loader2 } from 'lucide-react';
import { ApprovalStatus } from '../backend';

function MemberCard({ principalStr }: { principalStr: string }) {
  const { data: profile } = useGetMemberProfile(principalStr as any);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = profile?.name || 'Unnamed Member';

  return (
    <Link to="/members/$principal" params={{ principal: principalStr }}>
      <Card className="hover:shadow-paper-lg transition-shadow cursor-pointer">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {profile?.name ? getInitials(profile.name) : '?'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">{displayName}</h3>
              <p className="text-xs text-muted-foreground font-mono truncate">
                {principalStr.slice(0, 20)}...
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function MembersDirectoryPage() {
  const { data: approvals = [], isLoading } = useListApprovals();

  // Filter to show only approved members
  const approvedMembers = approvals.filter((a) => a.status === ApprovalStatus.approved);

  return (
    <main className="flex-1 py-8">
      <div className="container max-w-6xl">
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
            <Users className="h-8 w-8" />
            Members Directory
          </h1>
          <p className="text-muted-foreground">
            Explore our community of contributors
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : approvedMembers.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="font-semibold text-lg mb-2">No members yet</h3>
              <p className="text-muted-foreground">
                Be the first to join our community!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approvedMembers.map((approval) => (
              <MemberCard key={approval.principal.toString()} principalStr={approval.principal.toString()} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
