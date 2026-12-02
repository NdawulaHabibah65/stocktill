import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { logout } from '../../features/auth/api/auth';
import { LogoMark } from '../../shared/ui/Logo';
import { getIcon } from './navigation';

interface HeaderProps {
  onOpenNav: () => void;
}

export function Header({ onOpenNav }: HeaderProps) {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  const today = new Date().toLocaleDateString('en-UG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-surface-100 bg-surface-50/90 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenNav}
          aria-label="Open navigation"
          aria-controls="main-navigation"
          className="-ml-1 rounded-lg p-2 text-surface-500 hover:bg-surface-100 md:hidden"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <LogoMark className="h-8 w-8 md:hidden" />
        <h2 className="hidden truncate font-display text-lg font-semibold text-ink md:block">{today}</h2>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/pos?voice=1')}
          className="btn-voice btn-sm hidden md:inline-flex"
        >
          <span className="h-4 w-4 [&>svg]:h-4 [&>svg]:w-4">{getIcon('mic')}</span>
          Voice sale
        </button>
        <Link
          to="/change-password"
          className="btn-secondary btn-sm"
          aria-label="Change password"
          title="Change password"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
          <span className="hidden lg:inline">Change password</span>
        </Link>
        <button onClick={handleLogout} className="btn-secondary btn-sm" aria-label="Sign out" title="Sign out">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span className="hidden lg:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
