import { useEffect, useState } from 'react';
import { Info, Loader2 } from 'lucide-react';
import Modal from '../common/Modal';

export default function QuantityAdjustModal({
  product,
  isOpen,
  onClose,
  onSave,
  isSaving = false,
}) {
  const [quantity, setQuantity] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (product && isOpen) {
      setQuantity(product.availableQuantity);
      setError('');
    }
  }, [product, isOpen]);

  if (!product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = Number(quantity);
    if (!Number.isInteger(parsed) || parsed < 0) {
      setError('Please enter a whole number of 0 or greater.');
      return;
    }
    if (parsed > 10000) {
      setError('Quantity cannot exceed 10,000.');
      return;
    }
    setError('');
    await onSave(product._id, parsed);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSaving ? undefined : onClose}
      title="Update Available Quantity"
      description={product.title}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-xs">
          <div>
            <p className="text-slate-500">Currently Available</p>
            <p className="mt-0.5 text-lg font-extrabold text-slate-900">
              {product.availableQuantity}
            </p>
          </div>
          <div className="border-l border-slate-200">
            <p className="text-slate-500">Reserved Orders</p>
            <p className="mt-0.5 text-lg font-extrabold text-indigo-600">
              {product.reservedQuantity}
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="adjust-available-qty" className="label-text">
            Available Quantity (excluding reserved orders)
          </label>
          <input
            id="adjust-available-qty"
            type="number"
            min="0"
            step="1"
            max="10000"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              if (error) setError('');
            }}
            className={`input-field text-base font-bold ${error ? 'input-error' : ''}`}
            disabled={isSaving}
            autoFocus
          />
          {error ? (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
          ) : null}
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <p>
            Sold some units offline? Reduce this number directly. The{' '}
            <strong>{product.reservedQuantity}</strong> unit(s) currently reserved by students will stay protected and are not affected here.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={isSaving} className="btn-primary">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Update Quantity
          </button>
        </div>
      </form>
    </Modal>
  );
}
