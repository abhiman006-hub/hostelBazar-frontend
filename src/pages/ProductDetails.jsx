import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Edit3,
  Info,
  Loader2,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { productService } from '../services/product.service';
import { orderService } from '../services/order.service';
import { showErrorToast } from '../utils/errorHandler';
import {
  formatCurrency,
  formatDate,
  formatPickupLocation,
} from '../utils/formatCurrency';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import QuantitySelector from '../components/common/QuantitySelector';
import UserAvatar from '../components/common/UserAvatar';
import EmptyState from '../components/common/EmptyState';
import ReservationConfirmation from '../components/orders/ReservationConfirmation';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedQty, setSelectedQty] = useState(1);
  const [isReserving, setIsReserving] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const fetchProduct = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await productService.getProductById(id);
      setProduct(data.product);
      setIsOwner(Boolean(data.isOwner));
      setSelectedQty((prev) =>
        data.product.availableQuantity > 0
          ? Math.min(Math.max(1, prev), data.product.availableQuantity)
          : 1
      );
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleReserve = async () => {
    if (!product || isReserving) return;
    setIsReserving(true);
    try {
      const result = await orderService.createReservation(product._id, selectedQty);
      const { order, inventory } = result.data;

      setProduct((prev) =>
        prev
          ? {
              ...prev,
              availableQuantity: inventory.availableQuantity,
              reservedQuantity: inventory.reservedQuantity,
            }
          : prev
      );
      setConfirmedOrder(order);
      toast.success('Item reserved! Check pickup room details below.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showErrorToast(err, 'Unable to reserve this item.');
      // Refresh latest inventory on conflicts
      if (err?.status === 409) {
        fetchProduct();
      }
    } finally {
      setIsReserving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading product details..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <EmptyState
          title="Product not available"
          description={
            error?.message || 'This listing may have been removed or paused by the seller.'
          }
          action={
            <button type="button" onClick={() => navigate('/')} className="btn-primary">
              <ArrowLeft className="h-4 w-4" />
              Back to Marketplace
            </button>
          }
        />
      </div>
    );
  }

  if (confirmedOrder) {
    return (
      <div className="py-4">
        <ReservationConfirmation
          order={confirmedOrder}
          onContinueBrowsing={() => {
            setConfirmedOrder(null);
            fetchProduct();
          }}
        />
      </div>
    );
  }

  const isAvailable = product.status === 'active' && product.availableQuantity > 0;
  const pickupLocation = formatPickupLocation({
    hostelName: product.hostelName,
    sellerRoomNumber: product.sellerRoomNumber,
  });
  const totalAmount = Number(product.price) * selectedQty;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Two-column product showcase */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Product Image */}
        <div className="lg:col-span-7">
          <div className="card overflow-hidden bg-white p-2 sm:p-3">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100">
              <img
                src={product.image?.url}
                alt={product.title}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* Right: Info & Reservation */}
        <div className="space-y-5 lg:col-span-5">
          <div className="card p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                {product.category}
              </span>
              {product.status === 'active' ? (
                product.availableQuantity > 0 ? (
                  <StatusBadge status="active" />
                ) : (
                  <StatusBadge status="sold_out" />
                )
              ) : (
                <StatusBadge status={product.status} />
              )}
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
              {product.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-3xl font-extrabold tracking-tight text-slate-900">
                {formatCurrency(product.price)}
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <PackageCheck className="h-3.5 w-3.5" />
                {product.availableQuantity} available
              </span>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {product.description}
              </p>
            </div>

            {/* Seller & Pickup details */}
            <div className="mt-5 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
              <div className="flex items-center gap-3">
                <UserAvatar user={product.seller} size="md" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Listed by</p>
                  <p className="truncate text-sm font-bold text-slate-900">
                    {product.seller?.fullName || 'Hostel Student'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Pickup Location
                  </p>
                  <p className="text-sm font-bold text-slate-900">{pickupLocation}</p>
                </div>
              </div>

              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Listed on {formatDate(product.createdAt)}
              </p>
            </div>

            {/* Action Area */}
            <div className="mt-6">
              {isOwner ? (
                <div className="space-y-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-4">
                  <p className="text-sm font-semibold text-indigo-900">
                    This is your own listing
                  </p>
                  <p className="text-xs text-indigo-700/90">
                    You cannot reserve your own product. Manage quantity, status, or details from your listings dashboard.
                    {product.reservedQuantity > 0
                      ? ` Currently ${product.reservedQuantity} unit(s) reserved by buyers.`
                      : ''}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      to={`/products/${product._id}/edit`}
                      className="btn-primary flex-1 py-2 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Listing
                    </Link>
                    <Link
                      to="/my-listings"
                      className="btn-secondary flex-1 py-2 text-xs"
                    >
                      My Listings
                    </Link>
                  </div>
                </div>
              ) : isAvailable ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Select quantity
                      </p>
                      <p className="text-xs text-slate-500">
                        Max {product.availableQuantity} available
                      </p>
                    </div>
                    <QuantitySelector
                      value={selectedQty}
                      onChange={setSelectedQty}
                      min={1}
                      max={product.availableQuantity}
                      disabled={isReserving}
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3">
                    <span className="text-sm font-medium text-slate-600">
                      Total to pay on pickup
                    </span>
                    <span className="text-lg font-extrabold text-slate-900">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleReserve}
                    disabled={isReserving}
                    className="btn-primary w-full py-3.5 text-base shadow-sm"
                  >
                    {isReserving ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Reserving...
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-5 w-5" />
                        Reserve &amp; Pick Up
                      </>
                    )}
                  </button>

                  <div className="flex items-start gap-2 text-xs text-slate-500">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      No online payment required. Collect directly from{' '}
                      <strong className="text-slate-700">{pickupLocation}</strong> and settle in person.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-800">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-bold">
                      {product.availableQuantity === 0
                        ? 'Currently sold out'
                        : 'Listing unavailable'}
                    </p>
                    <p className="mt-0.5 text-xs text-rose-700">
                      This item cannot be reserved right now. Check back later or browse other items on HostelBazaar.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
