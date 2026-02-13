import { Link, useNavigate } from '@tanstack/react-router';
import { useIsCallerAdmin } from '../../hooks/useQueries';
import LoginButton from '../auth/LoginButton';
import { Button } from '@/components/ui/button';
import { Scroll, Users, Shield } from 'lucide-react';

export default function AppHeader() {
  const navigate = useNavigate();
  const { data: isAdmin } = useIsCallerAdmin();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img src="/assets/generated/ic-logo.dim_512x512.png" alt="I Conclave" className="h-10 w-10" />
            <span className="font-display text-xl font-semibold tracking-tight">I Conclave</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/' })}
            >
              Home
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/ideas' })}
            >
              <Scroll className="h-4 w-4 mr-2" />
              Ideas Board
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/members' })}
            >
              <Users className="h-4 w-4 mr-2" />
              Members
            </Button>
            {isAdmin && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ to: '/admin/approvals' })}
              >
                <Shield className="h-4 w-4 mr-2" />
                Approvals
              </Button>
            )}
          </nav>
        </div>
        <LoginButton />
      </div>
    </header>
  );
}
