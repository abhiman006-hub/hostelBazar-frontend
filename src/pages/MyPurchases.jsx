import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, ShoppingBag, Store } from 'lucide-react';
import { toast } from 'sonner';
import { orderService } from '../services/order.service';
import { showErrorToast } from '../utils/errorHandler';
import OrderCard from '../components/orders/OrderCard';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'reserved', label: 'Reserved' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyPurchases() {
  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    reserved: 0,
    completed: 0,
    cancelled: 0,
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [busyOrderId, setBusyOrderId] = useState(null);

  const fetchPurchases = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await orderService.getMyPurchases({
        status: statusFilter,
        page,
        limit: 10,
      });
      setOrders(data.orders || []);
      if (data.counts) setCounts(data.counts);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      setFetchError(err);
      showErrorToast(err, 'Failed to load your purchases.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchPurchases();
  }, [fetchPurchases]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setBusyOrderId(cancelTarget._id);
    try {
      await orderService.cancelOrder(cancelTarget._id);
      toast.success('Reservation cancelled. Stock has been restored.');
      setCancelTarget(null);
      await fetchPurchases();
    } catch (err) {
      showErrorToast(err, 'Could not cancel this reservation.');
    } finally {
      setBusyOrderId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            My Purchases
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track items you&apos;ve reserved, pickup room details, and completed collections.
          </p>
        </div>
        <Link to="/" className="btn-secondary">
          <Store className="h-4 w-4" />
          Browse Marketplace
        </Link>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setStatusFilter(tab.key);
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === tab.key
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-100'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                statusFilter === tab.key
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {counts[tab.key] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <LoadingSpinner size="lg" label="Loading your purchases..." />
        </div>
      ) : fetchError ? (
        <EmptyState
          icon={RefreshCw}
          title="Could not load purchases"
          description={fetchError.message}
          action={
            <button type="button" onClick={fetchPurchases} className="btn-primary">
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          }
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={
            statusFilter === 'all'
              ? 'No reservations yet'
              : `No ${statusFilter} purchases`
          }
          description={
            statusFilter === 'all'
              ? 'Browse the marketplace to reserve books, gadgets, or hostel essentials for room-to-room pickup.'
              : 'Orders matching this status will appear here.'
          }
          action={
            statusFilter === 'all' ? (
              <Link to="/" className="btn-primary">
                Explore Marketplace
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="btn-secondary"
              >
                Show All Purchases
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              role="buyer"
              busyOrderId={busyOrderId}
              onCancel={(ord) => setCancelTarget(ord)}
            />
          ))}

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

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        isLoading={Boolean(busyOrderId)}
        title="Cancel this reservation?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel your reservation for ${cancelTarget.quantity} × "${cancelTarget.productTitle}"? The reserved quantity will be returned to the seller's available stock.`
            : ''
        }
        confirmLabel="Cancel Reservation"
        cancelLabel="Keep Reservation"
        variant="danger"
      />
    </div>
  );
}
