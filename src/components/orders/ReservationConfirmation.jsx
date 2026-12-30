import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Hash,
  Info,
  MapPin,
  Package,
  ShoppingBag,
  User,
} from 'lucide-react';
import { formatCurrency, formatPickupLocation } from '../../utils/formatCurrency';
import StatusBadge from '../common/StatusBadge';

export default function ReservationConfirmation({ order, onContinueBrowsing }) {
  const pickupLocation = formatPickupLocation({
    hostelName: order.hostelName,
    sellerRoomNumber: order.sellerRoomNumber,
  });

  return (
    <div className="card mx-auto max-w-xl p-6 shadow-card sm:p-8">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Reservation Confirmed!
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Your item has been held for you. Please pick it up directly from the seller&apos;s room.
        </p>
        <div className="mt-3">
          <StatusBadge status="reserved" />
        </div>
      </div>

      {/* Summary card */}
      <div className="mt-6 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 sm:p-5">
        <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3.5">
          <img
            src={order.productImage}
            alt={order.productTitle}
            className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
          />
          <div className="min-w-0">
            <p className="truncate font-bold text-slate-900">{order.productTitle}</p>
            <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-slate-500">
              <Hash className="h-3 w-3" />
              {order._id}
            </p>
          </div>
        </div>

        <dl className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <Package className="h-4 w-4" />
              Reserved quantity
            </dt>
            <dd className="font-bold text-slate-900">
              {order.quantity} {order.quantity === 1 ? 'unit' : 'units'}
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-slate-500">Unit price</dt>
            <dd className="font-medium text-slate-700">{formatCurrency(order.unitPrice)}</dd>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/70 pt-2.5">
            <dt className="font-semibold text-slate-900">Total amount to settle</dt>
            <dd className="text-lg font-extrabold text-indigo-700">
              {formatCurrency(order.totalPrice)}
            </dd>
          </div>

          <div className="flex items-center justify-between pt-1">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <User className="h-4 w-4" />
              Seller
            </dt>
            <dd className="font-semibold text-slate-900">
              {order.seller?.fullName || 'Hostel Student'}
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <MapPin className="h-4 w-4 text-indigo-500" />
              Pickup room
            </dt>
            <dd className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
              {pickupLocation}
            </dd>
          </div>
        </dl>
      </div>

      {/* Pickup reminder */}
      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          <strong>Direct hostel pickup:</strong> There is no delivery or online payment on HostelBazaar. Visit <strong>{pickupLocation}</strong> to collect your item and settle payment directly with the seller. Once handed over, the seller will mark this order as collected.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <Link to="/my-purchases" className="btn-primary flex-1">
          <ShoppingBag className="h-4 w-4" />
          View My Purchases
        </Link>
        {onContinueBrowsing ? (
          <button
            type="button"
            onClick={onContinueBrowsing}
            className="btn-secondary flex-1"
          >
            Back to Product
          </button>
        ) : (
          <Link to="/" className="btn-secondary flex-1">
            Browse More Items
          </Link>
        )}
      </div>
    </div>
  );
}
