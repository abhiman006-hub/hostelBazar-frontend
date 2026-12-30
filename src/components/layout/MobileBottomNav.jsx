import { NavLink } from 'react-router-dom';
import { Package, ShoppingBag, Store, Tag, User } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'Browse', icon: Store, end: true },
  { to: '/my-listings', label: 'Listings', icon: Package },
  { to: '/my-purchases', label: 'Purchases', icon: ShoppingBag },
  { to: '/my-sales', label: 'Sales', icon: Tag },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function MobileBottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-1 py-1.5">
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-indigo-50' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={isActive ? 2.4 : 2} />
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
