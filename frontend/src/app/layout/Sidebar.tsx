import { NavLink } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { Logo } from '../../shared/ui/Logo';
import { getIcon, mobilePaths, navigation } from './navigation';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-ink/50 md:hidden"
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen w-64 max-w-[85vw] flex-col bg-ink transition-transform duration-200 ease-out md:w-60 md:max-w-none md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        id="main-navigation"
        aria-label="Main navigation"
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Logo tone="light" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-primary-200 hover:bg-white/10 hover:text-white md:hidden"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-6">
          {navigation
            .filter((item) => item.roles.includes(user.role))
            .map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                title={item.name}
                aria-label={item.name}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'nav-item-active' : ''} ${
                    mobilePaths.has(item.path) ? 'hidden md:flex' : ''
                  }`
                }
                end={item.path === '/'}
              >
                {getIcon(item.icon)}
                <span>{item.name}</span>
              </NavLink>
            ))}
        </nav>
        <div className="shrink-0 border-t border-white/10 p-4">
          <p className="truncate text-sm font-semibold text-white">
            {user.first_name} {user.last_name}
          </p>
          <p className="text-xs capitalize text-primary-300">{user.role}</p>
        </div>
      </aside>
    </>
  );
}
