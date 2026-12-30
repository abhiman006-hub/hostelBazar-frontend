import { Link } from 'react-router-dom';
import { MapPin, Store } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200/80 bg-white pb-20 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Store className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Hostel<span className="text-indigo-600">Bazaar</span>
              </p>
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3 w-3" />
                Direct room-to-room pickup inside your hostel
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
            <Link to="/" className="hover:text-indigo-600">
              Marketplace
            </Link>
            <Link to="/sell" className="hover:text-indigo-600">
              Sell Something
            </Link>
            <Link to="/my-listings" className="hover:text-indigo-600">
              My Listings
            </Link>
            <Link to="/my-purchases" className="hover:text-indigo-600">
              My Purchases
            </Link>
            <Link to="/my-sales" className="hover:text-indigo-600">
              My Sales
            </Link>
          </div>
        </div>
        <div className="mt-6 border-t border-slate-100 pt-5 text-xs text-slate-400">
          © {new Date().getFullYear()} HostelBazaar. Built for campus students — zero shipping, zero gateway fees, settle directly on pickup.
        </div>
      </div>
    </footer>
  );
}
