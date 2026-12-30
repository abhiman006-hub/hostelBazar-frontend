import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, RefreshCw, Tag } from 'lucide-react';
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
  { key: 'reserved', label: 'Awaiting Pickup' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MySales() {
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

  const [actionDialog, setActionDialog] = useState({
    type: null, // 'complete' | 'cancel'
    order: null,
  });
  const [busyOrderId, setBusyOrderId] = useState(null);

  const fetchSales = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await orderService.getMySales({
        status: statusFilter,
        page,
        limit: 10,
      });
      setOrders(data.orders || []);
      if (data.counts) setCounts(data.counts);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      setFetchError(err);
      showErrorToast(err, 'Failed to load incoming reservations.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  const handleConfirmAction = async () => {
    const { type, order } = actionDialog;
    if (!type || !order) return;

    setBusyOrderId(order._id);
    try {
      if (type === 'complete') {
        await orderService.completeOrder(order._id);
        toast.success('Handover confirmed! Order marked as collected.');
      } else {
        await orderService.cancelOrder(order._id);
        toast.success('Reservation cancelled and quantity restored.');
      }
      setActionDialog({ type: null, order: null });
      await fetchSales();
    } catch (err) {
      showErrorToast(
        err,
        type === 'complete'
          ? 'Could not mark order as collected.'
          : 'Could not cancel reservation.'
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  const dialogCopy =
    actionDialog.type === 'complete'
      ? {
          title: 'Confirm physical handover?',
          description: `Mark ${actionDialog.order?.quantity} × "${actionDialog.order?.productTitle}" as collected by ${actionDialog.order?.buyer?.fullName || 'the buyer'}. This action is final and cannot be undone.`,
          confirmLabel: 'Mark as Collected',
          variant: 'mint',
        }
      : {
          title: 'Cancel this buyer reservation?',
          description: `Cancel ${actionDialog.order?.quantity} × "${actionDialog.order?.productTitle}" reserved by ${actionDialog.order?.buyer?.fullName || 'the buyer'}. The quantity will be restored to your available stock.`,
          confirmLabel: 'Cancel Reservation',
          variant: 'danger',
        };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            My Sales
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Confirm pickups when buyers collect items from your room, or cancel pending reservations.
          </p>
        </div>
        <Link to="/my-listings" className="btn-secondary">
          <Package className="h-4 w-4" />
          My Listings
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
          <LoadingSpinner size="lg" label="Loading incoming sales..." />
        </div>
      ) : fetchError ? (
        <EmptyState
          icon={RefreshCw}
          title="Could not load sales"
          description={fetchError.message}
          action={
            <button type="button" onClick={fetchSales} className="btn-primary">
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          }
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Tag}
          title={
            statusFilter === 'all'
              ? 'No incoming reservations yet'
              : `No ${statusFilter} sales`
          }
          description={
            statusFilter === 'all'
              ? 'When fellow students reserve your listed items, they will show up here so you can confirm handover.'
              : 'Sales orders with this status will appear here.'
          }
          action={
            statusFilter === 'all' ? (
              <Link to="/sell" className="btn-primary">
                List a Product
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="btn-secondary"
              >
                Show All Sales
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
              role="seller"
              busyOrderId={busyOrderId}
              onComplete={(ord) => setActionDialog({ type: 'complete', order: ord })}
              onCancel={(ord) => setActionDialog({ type: 'cancel', order: ord })}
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
        isOpen={Boolean(actionDialog.order)}
        onClose={() => setActionDialog({ type: null, order: null })}
        onConfirm={handleConfirmAction}
        isLoading={Boolean(busyOrderId)}
        {...dialogCopy}
      />
    </div>
  );
}
