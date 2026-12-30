export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Books',
  'Notes',
  'Stationery',
  'Clothing',
  'Furniture',
  'Sports',
  'Accessories',
  'Daily Essentials',
  'Others',
];

export const PRODUCT_STATUSES = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  REMOVED: 'removed',
};

export const ORDER_STATUSES = {
  RESERVED: 'reserved',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest listings' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'oldest', label: 'Oldest first' },
];

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
