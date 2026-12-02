import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { getIcon, mobileNavigation } from './navigation';

function Tab({ item }: { item: (typeof mobileNavigation)[number] }) {
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      aria-label={item.name}
      className={({ isActive }) =>
        `flex h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition-colors ${
          isActive ? 'text-primary-600' : 'text-surface-400 active:text-surface-600'
        }`
      }
    >
      {getIcon(item.icon)}
      <span className="leading-none">{item.name}</span>
    </NavLink>
  );
}

export function MobileTabBar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const items = mobileNavigation.filter((item) => item.roles.includes(user.role));
  const left = items.slice(0, 2);
  const right = items.slice(2);

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-surface-100 bg-white/95 backdrop-blur md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5 items-stretch">
        {left.map((item) => (
          <Tab key={item.path} item={item} />
        ))}
        {left.length < 2 && <span />}
        <div className="relative flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/pos?voice=1')}
            aria-label="Start a voice sale"
            className="absolute -top-6 flex h-16 w-16 items-center justify-center rounded-full bg-sun-500 text-ink shadow-sun ring-4 ring-surface-50 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-sun-600"
          >
            {getIcon('mic')}
          </button>
          <span className="mt-[2.6rem] text-[11px] font-semibold leading-none text-surface-500">
            Voice
          </span>
        </div>
        {right.map((item) => (
          <Tab key={item.path} item={item} />
        ))}
        {right.length < 2 && <span />}
      </div>
    </nav>
  );
}
