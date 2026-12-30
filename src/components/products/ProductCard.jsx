import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, PackageCheck, User } from 'lucide-react';
import { formatCurrency, formatPickupLocation } from '../../utils/formatCurrency';

export default function ProductCard({ product }) {
  const isAvailable = product.status === 'active' && product.availableQuantity > 0;
  const pickupLocation = formatPickupLocation({
    hostelName: product.hostelName,
    sellerRoomNumber: product.sellerRoomNumber,
  });

  return (
    <article className="card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200/80 hover:shadow-card">
      <Link
        to={`/products/${product._id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100"
      >
        <img
          src={product.image?.url}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur-sm">
            {product.category}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          {isAvailable ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Available
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50/95 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 backdrop-blur-sm">
              Sold Out
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={`/products/${product._id}`} className="focus:outline-none">
          <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
            {product.title}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            {formatCurrency(product.price)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <PackageCheck className="h-3.5 w-3.5" />
            {product.availableQuantity} {product.availableQuantity === 1 ? 'unit' : 'units'}
          </span>
        </div>

        <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 truncate">
            <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate font-medium text-slate-700">
              {product.seller?.fullName || 'Hostel Student'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            <span className="truncate">{pickupLocation}</span>
          </div>
        </div>

        <Link
          to={`/products/${product._id}`}
          className="btn-secondary mt-4 w-full py-2 text-xs font-semibold group-hover:border-indigo-200 group-hover:bg-indigo-50 group-hover:text-indigo-700"
        >
          View Details
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
