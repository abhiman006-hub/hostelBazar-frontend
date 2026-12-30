import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('You have been logged out.');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-slate-900 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Store className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-slate-900">
              Hostel<span className="text-indigo-600">Bazaar</span>
            </span>
            <span className="hidden text-[10px] font-medium tracking-wide text-slate-400 sm:block">
              CAMPUS MARKETPLACE
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            <Store className="h-4 w-4" />
            Marketplace
          </NavLink>
          <NavLink to="/my-listings" className={navLinkClass}>
            <Package className="h-4 w-4" />
            My Listings
          </NavLink>
          <NavLink to="/my-purchases" className={navLinkClass}>
            <ShoppingBag className="h-4 w-4" />
            My Purchases
          </NavLink>
          <NavLink to="/my-sales" className={navLinkClass}>
            <Tag className="h-4 w-4" />
            My Sales
          </NavLink>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            to="/sell"
            className="btn-primary px-3 py-2 text-xs sm:px-4 sm:text-sm"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Sell Something</span>
          </Link>

          <Link
            to="/profile"
            className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-2 py-1.5 pr-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:inline-flex"
            title="View Profile"
          >
            <UserAvatar user={user} size="sm" className="h-7 w-7 text-[11px]" />
            <span className="max-w-[110px] truncate">{user?.fullName?.split(' ')[0] || 'Profile'}</span>
          </Link>

          <Link
            to="/profile"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 sm:hidden"
            aria-label="Profile"
          >
            <User className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden xl:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
