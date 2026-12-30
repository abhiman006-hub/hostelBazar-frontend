import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Hash,
  MapPin,
  User,
  XCircle,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import {
  formatCurrency,
  formatDateTime,
  formatPickupLocation,
} from '../../utils/formatCurrency';

export default function OrderCard({
  order,
  role = 'buyer',
  onComplete,
  onCancel,
  busyOrderId = null,
}) {
  const isBusy = busyOrderId === order._id;
  const isReserved = order.status === 'reserved';
  const counterparty = role === 'seller' ? order.buyer : order.seller;
  const pickupLocation = formatPickupLocation({
    hostelName: order.hostelName,
    sellerRoomNumber: order.sellerRoomNumber,
  });

  const productRefId =
    typeof order.product === 'object' ? order.product?._id : order.product;
  const productRemoved =
    typeof order.product === 'object' && order.product?.status === 'removed';

  return (
    <article className="card overflow-hidden p-4 transition-all hover:border-slate-300/90 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        {/* Product image snapshot */}
        <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-28">
          <img
            src={order.productImage}
            alt={order.productTitle}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Order info */}
        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {productRefId && !productRemoved ? (
                    <Link
                      to={`/products/${productRefId}`}
                      className="truncate text-base font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {order.productTitle}
                    </Link>
                  ) : (
                    <h3 className="truncate text-base font-bold text-slate-900">
                      {order.productTitle}
                    </h3>
                  )}
                  {productRemoved ? (
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Listing removed
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-slate-400">
                  <Hash className="h-3 w-3" />
                  Order {order._id}
                </p>
              </div>
              <StatusBadge status={order.status} compact={false} />
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">
                  {role === 'seller' ? 'Buyer: ' : 'Seller: '}
                  <strong className="font-semibold text-slate-800">
                    {counterparty?.fullName || 'Student'}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <span className="truncate">{pickupLocation}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{formatDateTime(order.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Pricing + Actions */}
          <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="text-slate-600">
                Qty: <strong className="font-bold text-slate-900">{order.quantity}</strong>
              </span>
              <span className="text-slate-400">×</span>
              <span className="text-slate-600">
                {formatCurrency(order.unitPrice)}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 font-extrabold text-slate-900">
                Total: {formatCurrency(order.totalPrice)}
              </span>
            </div>

            {isReserved ? (
              <div className="flex flex-wrap items-center gap-2">
                {role === 'seller' && onComplete ? (
                  <button
                    type="button"
                    onClick={() => onComplete(order)}
                    disabled={isBusy}
                    className="btn-mint px-3.5 py-2 text-xs"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark as Collected
                  </button>
                ) : null}
                {onCancel ? (
                  <button
                    type="button"
                    onClick={() => onCancel(order)}
                    disabled={isBusy}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Reservation
                  </button>
                ) : null}
              </div>
            ) : order.status === 'completed' && order.completedAt ? (
              <p className="text-xs font-medium text-emerald-700">
                Collected on {formatDateTime(order.completedAt)}
              </p>
            ) : order.status === 'cancelled' && order.cancelledAt ? (
              <p className="text-xs font-medium text-rose-600">
                Cancelled on {formatDateTime(order.cancelledAt)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
