import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { toast } from 'sonner';
import { productService } from '../services/product.service';
import { showErrorToast } from '../utils/errorHandler';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ProductForm from '../components/products/ProductForm';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const loadProduct = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await productService.getProductById(id);
      if (!data.isOwner) {
        setError({ message: 'You can only edit your own listings.' });
        return;
      }
      if (data.product.status === 'removed') {
        setError({ message: 'Removed listings cannot be edited.' });
        return;
      }
      setProduct(data.product);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setUploadProgress(0);
    try {
      await productService.updateProduct(id, formData, (event) => {
        if (event.total) {
          setUploadProgress(Math.round((event.loaded * 100) / event.total));
        }
      });
      toast.success('Listing updated successfully.');
      navigate('/my-listings');
      return { success: true };
    } catch (err) {
      const normalized = showErrorToast(err, 'Failed to update listing.');
      return { error: normalized };
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading listing..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <EmptyState
          title="Cannot edit listing"
          description={error?.message || 'Listing not found.'}
          action={
            <button
              type="button"
              onClick={() => navigate('/my-listings')}
              className="btn-primary"
            >
              Back to My Listings
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <button
        type="button"
        onClick={() => navigate('/my-listings')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Listings
      </button>

      <div className="card p-6 shadow-card sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-5">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Edit Listing
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Existing reservations retain the original price and pickup room snapshots.
          </p>
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <span>
              To adjust <strong>Available Quantity</strong> ({product.availableQuantity} available, {product.reservedQuantity} reserved), use the quick &ldquo;Update Qty&rdquo; button on your My Listings dashboard.
            </span>
          </div>
        </div>

        <ProductForm
          mode="edit"
          initialValues={product}
          existingImageUrl={product.image?.url}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          uploadProgress={uploadProgress}
          submitLabel="Save Changes"
          onCancel={() => navigate('/my-listings')}
        />
      </div>
    </div>
  );
}
