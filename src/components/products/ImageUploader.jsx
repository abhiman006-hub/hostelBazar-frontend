import { useEffect, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '../../utils/constants';

export default function ImageUploader({
  file,
  existingImageUrl = '',
  onChange,
  error = '',
  uploadProgress = 0,
  isUploading = false,
  label = 'Product photograph',
  required = true,
}) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(existingImageUrl);
  const [localError, setLocalError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(existingImageUrl || '');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file, existingImageUrl]);

  const validateAndSelect = (selectedFile) => {
    if (!selectedFile) return;

    if (!ALLOWED_IMAGE_TYPES.includes(selectedFile.type)) {
      setLocalError('Please choose a JPEG, PNG, or WebP image.');
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE_BYTES) {
      setLocalError('Image must be 5 MB or smaller.');
      return;
    }

    setLocalError('');
    onChange(selectedFile);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    validateAndSelect(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    validateAndSelect(dropped);
  };

  const handleRemove = () => {
    setLocalError('');
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const displayError = localError || error;

  return (
    <div>
      <label className="label-text">
        {label} {required ? <span className="text-rose-500">*</span> : null}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        disabled={isUploading}
      />

      {previewUrl ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
            <img
              src={previewUrl}
              alt="Preview"
              className="h-full w-full object-contain"
            />
            {isUploading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/60 px-6 text-white backdrop-blur-sm">
                <UploadCloud className="mb-2 h-8 w-8 animate-bounce" />
                <p className="text-sm font-semibold">
                  Uploading image... {uploadProgress}%
                </p>
                <div className="mt-3 h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">
            <p className="truncate text-xs font-medium text-slate-600">
              {file ? `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)` : 'Current product image'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isUploading}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Replace
              </button>
              {file ? (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          disabled={isUploading}
          className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/70'
              : displayError
                ? 'border-rose-300 bg-rose-50/40 hover:border-rose-400'
                : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/30'
          }`}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/80">
            <ImagePlus className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            Click to upload or drag and drop
          </p>
          <p className="mt-1 text-xs text-slate-500">
            JPEG, PNG, or WebP • Maximum size 5 MB
          </p>
        </button>
      )}

      {displayError ? (
        <p className="mt-1.5 text-xs font-medium text-rose-600">{displayError}</p>
      ) : null}
    </div>
  );
}
