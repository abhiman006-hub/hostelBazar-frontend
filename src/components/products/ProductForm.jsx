import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IndianRupee, Loader2, MapPin } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../utils/constants';
import { productFormSchema } from '../../utils/validators';
import { applyServerFieldErrors } from '../../utils/errorHandler';
import ImageUploader from './ImageUploader';

export default function ProductForm({
  mode = 'create',
  initialValues = {},
  existingImageUrl = '',
  onSubmit,
  isSubmitting = false,
  uploadProgress = 0,
  submitLabel,
  onCancel,
}) {
  const isEdit = mode === 'edit';
  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      title: initialValues.title || '',
      description: initialValues.description || '',
      category: initialValues.category || '',
      price: initialValues.price ?? '',
      availableQuantity: isEdit ? undefined : initialValues.availableQuantity ?? 1,
      hostelName: initialValues.hostelName || '',
      sellerRoomNumber: initialValues.sellerRoomNumber || '',
    },
  });

  const handleFormSubmit = async (values) => {
    if (!isEdit && !imageFile) {
      setImageError('Please upload a product photograph.');
      return;
    }
    setImageError('');

    const formData = new FormData();
    formData.append('title', values.title.trim());
    formData.append('description', values.description.trim());
    formData.append('category', values.category);
    formData.append('price', String(values.price));
    formData.append('hostelName', (values.hostelName || '').trim());
    formData.append('sellerRoomNumber', values.sellerRoomNumber.trim());

    if (!isEdit) {
      formData.append('availableQuantity', String(values.availableQuantity));
    }

    if (imageFile) {
      formData.append('image', imageFile);
    }

    const result = await onSubmit(formData);
    if (result?.error) {
      applyServerFieldErrors(result.error, setError);
      const imgErr = result.error.errors?.find((e) => e.field === 'image');
      if (imgErr) setImageError(imgErr.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6" noValidate>
      {/* Image */}
      <ImageUploader
        file={imageFile}
        existingImageUrl={existingImageUrl}
        onChange={(file) => {
          setImageFile(file);
          if (file) setImageError('');
        }}
        error={imageError}
        uploadProgress={uploadProgress}
        isUploading={isSubmitting && Boolean(imageFile)}
        required={!isEdit}
        label={isEdit ? 'Product photograph (optional to replace)' : 'Product photograph'}
      />

      {/* Core details */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="label-text">
            Product name <span className="text-rose-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            placeholder="e.g., Casio fx-991ES Plus Scientific Calculator"
            className={`input-field ${errors.title ? 'input-error' : ''}`}
            disabled={isSubmitting}
            {...register('title')}
          />
          {errors.title ? (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.title.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="category" className="label-text">
            Category <span className="text-rose-500">*</span>
          </label>
          <select
            id="category"
            className={`input-field ${errors.category ? 'input-error' : ''}`}
            disabled={isSubmitting}
            {...register('category')}
          >
            <option value="">Select a category</option>
            {PRODUCT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category ? (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.category.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="price" className="label-text">
            Price (INR) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="price"
              type="number"
              step="0.01"
              min="0"
              placeholder="350"
              className={`input-field pl-9 ${errors.price ? 'input-error' : ''}`}
              disabled={isSubmitting}
              {...register('price')}
            />
          </div>
          {errors.price ? (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.price.message}</p>
          ) : (
            <p className="mt-1 text-xs text-slate-400">Set to 0 if giving it away for free.</p>
          )}
        </div>

        {!isEdit ? (
          <div>
            <label htmlFor="availableQuantity" className="label-text">
              Available quantity <span className="text-rose-500">*</span>
            </label>
            <input
              id="availableQuantity"
              type="number"
              min="1"
              step="1"
              placeholder="1"
              className={`input-field ${errors.availableQuantity ? 'input-error' : ''}`}
              disabled={isSubmitting}
              {...register('availableQuantity')}
            />
            {errors.availableQuantity ? (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.availableQuantity.message}
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-400">Number of units ready for pickup.</p>
            )}
          </div>
        ) : null}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="label-text">
          Description <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="description"
          rows={4}
          placeholder="Mention condition, age, included accessories, or any minor defects so buyers know exactly what they're reserving."
          className={`input-field resize-y ${errors.description ? 'input-error' : ''}`}
          disabled={isSubmitting}
          {...register('description')}
        />
        {errors.description ? (
          <p className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      {/* Pickup Location */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
          <MapPin className="h-4 w-4 text-indigo-600" />
          Pickup Location Inside Hostel
        </div>
        <p className="mb-4 text-xs text-slate-600">
          Buyers will come directly to this room to inspect and collect the item. Payment is settled in person.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hostelName" className="label-text">
              Hostel / building name <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="hostelName"
              type="text"
              placeholder="e.g., Hostel B / Aryabhatta Hall"
              className={`input-field ${errors.hostelName ? 'input-error' : ''}`}
              disabled={isSubmitting}
              {...register('hostelName')}
            />
            {errors.hostelName ? (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.hostelName.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="sellerRoomNumber" className="label-text">
              Seller room number <span className="text-rose-500">*</span>
            </label>
            <input
              id="sellerRoomNumber"
              type="text"
              placeholder="e.g., B-204"
              className={`input-field ${errors.sellerRoomNumber ? 'input-error' : ''}`}
              disabled={isSubmitting}
              {...register('sellerRoomNumber')}
            />
            {errors.sellerRoomNumber ? (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.sellerRoomNumber.message}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="btn-secondary"
          >
            Cancel
          </button>
        ) : null}
        <button type="submit" disabled={isSubmitting} className="btn-primary min-w-[160px]">
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitLabel || (isEdit ? 'Save Changes' : 'Publish Listing')}
        </button>
      </div>
    </form>
  );
}
