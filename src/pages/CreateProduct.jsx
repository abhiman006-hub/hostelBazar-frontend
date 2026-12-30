import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { productService } from '../services/product.service';
import { showErrorToast } from '../utils/errorHandler';
import ProductForm from '../components/products/ProductForm';

export default function CreateProduct() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setUploadProgress(0);
    try {
      const response = await productService.createProduct(formData, (event) => {
        if (event.total) {
          setUploadProgress(Math.round((event.loaded * 100) / event.total));
        }
      });
      toast.success('Your product is now live on HostelBazaar!');
      const createdId = response?.data?.product?._id;
      navigate(createdId ? `/products/${createdId}` : '/my-listings');
      return { success: true };
    } catch (err) {
      const normalized = showErrorToast(err, 'Could not publish your listing.');
      return { error: normalized };
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="card p-6 shadow-card sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            New Listing
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
            Sell Something in Your Hostel
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add a clear photo, honest condition notes, and your room number so nearby students can reserve and pick it up.
          </p>
        </div>

        <ProductForm
          mode="create"
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          uploadProgress={uploadProgress}
          submitLabel="Publish Listing"
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
