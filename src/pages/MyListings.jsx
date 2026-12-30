import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  CheckCircle2,
  Clock,
  Edit3,
  Layers,
  MapPin,
  Package,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { productService } from '../services/product.service';
import { showErrorToast } from '../utils/errorHandler';
import { formatCurrency, formatPickupLocation } from '../utils/formatCurrency';
import DashboardCard from '../components/dashboard/DashboardCard';
import QuantityAdjustModal from '../components/dashboard/QuantityAdjustModal';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'paused', label: 'Paused' },
  { key: 'removed', label: 'Removed' },
];

export default function MyListings() {
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({
    totalListings: 0,
    activeListings: 0,
    pausedListings: 0,
    removedListings: 0,
    availableUnits: 0,
    reservedUnits: 0,
    pendingReservations: 0,
    completedSales: 0,
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [qtyTarget, setQtyTarget] = useState(null);
  const [isSavingQty, setIsSavingQty] = useState(false);

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    product: null,
    nextStatus: null,
  });
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const fetchListings = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await productService.getMyListings({
        status: statusFilter,
        page,
        limit: 12,
      });
      setProducts(data.products || []);
      if (data.summary) setSummary(data.summary);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      setFetchError(err);
      showErrorToast(err, 'Failed to load your listings.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleSaveQuantity = async (productId, newQuantity) => {
    setIsSavingQty(true);
    try {
      await productService.updateQuantity(productId, newQuantity);
      toast.success('Available quantity updated.');
      setQtyTarget(null);
      await fetchListings();
    } catch (err) {
      showErrorToast(err, 'Failed to update quantity.');
    } finally {
      setIsSavingQty(false);
    }
  };

  const openStatusConfirm = (product, nextStatus) => {
    setConfirmState({ isOpen: true, product, nextStatus });
  };

  const handleConfirmStatusChange = async () => {
    const { product, nextStatus } = confirmState;
    if (!product || !nextStatus) return;

    setIsUpdatingStatus(true);
    try {
      const res = await productService.updateStatus(product._id, nextStatus);
      toast.success(res.message || 'Listing status updated.');
      setConfirmState({ isOpen: false, product: null, nextStatus: null });
      await fetchListings();
    } catch (err) {
      showErrorToast(err, 'Could not update listing status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const confirmCopy = (() => {
    const { product, nextStatus } = confirmState;
    if (!product) return {};
    if (nextStatus === 'removed') {
      return {
        title: 'Remove this listing?',
        description: `"${product.title}" will be hidden from the marketplace permanently. Existing reservations and order histories will remain safely intact.`,
        confirmLabel: 'Remove Listing',
        variant: 'danger',
      };
    }
    if (nextStatus === 'paused') {
      return {
        title: 'Pause this listing?',
        description: `"${product.title}" will be temporarily hidden from new buyers. You can reactivate it anytime.`,
        confirmLabel: 'Pause Listing',
        variant: 'primary',
      };
    }
    return {
      title: 'Reactivate this listing?',
      description: `"${product.title}" will become visible to students again if its available quantity is greater than zero.`,
      confirmLabel: 'Reactivate',
      variant: 'mint',
    };
  })();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your items, update available stock, or pause and remove listings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/my-sales" className="btn-secondary">
            <Tag className="h-4 w-4" />
            View Reservations ({summary.pendingReservations})
          </Link>
          <Link to="/sell" className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <DashboardCard
          label="Total Listings"
          value={summary.totalListings}
          icon={Layers}
          tone="indigo"
        />
        <DashboardCard
          label="Active"
          value={summary.activeListings}
          icon={Package}
          tone="emerald"
        />
        <DashboardCard
          label="Available Units"
          value={summary.availableUnits}
          icon={Boxes}
          tone="violet"
          sublabel={
            summary.reservedUnits > 0
              ? `${summary.reservedUnits} reserved`
              : 'Ready for pickup'
          }
        />
        <DashboardCard
          label="Pending Pickups"
          value={summary.pendingReservations}
          icon={Clock}
          tone="amber"
        />
        <DashboardCard
          label="Completed Sales"
          value={summary.completedSales}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Status tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.key
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <LoadingSpinner size="lg" label="Loading your listings..." />
        </div>
      ) : fetchError ? (
        <EmptyState
          icon={RefreshCw}
          title="Could not load listings"
          description={fetchError.message}
          action={
            <button type="button" onClick={fetchListings} className="btn-primary">
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          }
        />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title={
            statusFilter === 'all'
              ? 'You haven’t listed any items yet'
              : `No ${statusFilter} listings`
          }
          description={
            statusFilter === 'all'
              ? 'Start decluttering your hostel room by listing books, electronics, or daily essentials.'
              : 'Try switching status tabs to see your other products.'
          }
          action={
            statusFilter === 'all' ? (
              <Link to="/sell" className="btn-primary">
                <Plus className="h-4 w-4" />
                Sell Your First Item
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="btn-secondary"
              >
                Show All Listings
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {products.map((product) => {
            const isRemoved = product.status === 'removed';
            const isPaused = product.status === 'paused';
            const pickupLocation = formatPickupLocation({
              hostelName: product.hostelName,
              sellerRoomNumber: product.sellerRoomNumber,
            });

            return (
              <article key={product._id} className="card p-4 sm:p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                  {/* Thumbnail */}
                  <Link
                    to={`/products/${product._id}`}
                    className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 md:h-24 md:w-28"
                  >
                    <img
                      src={product.image?.url}
                      alt={product.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  {/* Details */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/products/${product._id}`}
                        className="truncate text-base font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {product.title}
                      </Link>
                      <StatusBadge
                        status={
                          product.status === 'active' && product.availableQuantity === 0
                            ? 'sold_out'
                            : product.status
                        }
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="font-bold text-slate-900">
                        {formatCurrency(product.price)}
                      </span>
                      <span>{product.category}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                        {pickupLocation}
                      </span>
                    </div>

                    {/* Inventory pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                        Available: {product.availableQuantity}
                      </span>
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
                        Reserved: {product.reservedQuantity}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  {!isRemoved ? (
                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 md:border-t-0 md:pt-0">
                      <button
                        type="button"
                        onClick={() => setQtyTarget(product)}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        <Boxes className="h-3.5 w-3.5" />
                        Update Qty
                      </button>

                      <Link
                        to={`/products/${product._id}/edit`}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Link>

                      {isPaused ? (
                        <button
                          type="button"
                          onClick={() => openStatusConfirm(product, 'active')}
                          className="btn-mint px-3 py-2 text-xs"
                        >
                          <PlayCircle className="h-3.5 w-3.5" />
                          Reactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openStatusConfirm(product, 'paused')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
                        >
                          <PauseCircle className="h-3.5 w-3.5" />
                          Pause
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openStatusConfirm(product, 'removed')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                        aria-label={`Remove ${product.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs italic text-slate-400">
                      Soft-removed (orders preserved)
                    </span>
                  )}
                </div>
              </article>
            );
          })}

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}

      {/* Quantity adjustment modal */}
      <QuantityAdjustModal
        product={qtyTarget}
        isOpen={Boolean(qtyTarget)}
        onClose={() => setQtyTarget(null)}
        onSave={handleSaveQuantity}
        isSaving={isSavingQty}
      />

      {/* Confirm dialog for pause / reactivate / remove */}
      <ConfirmDialog
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState({ isOpen: false, product: null, nextStatus: null })}
        onConfirm={handleConfirmStatusChange}
        isLoading={isUpdatingStatus}
        {...confirmCopy}
      />
    </div>
  );
}
