const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export const formatCurrency = (amount) => {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '₹0';
  if (numeric === 0) return 'Free (₹0)';
  return inrFormatter.format(numeric);
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const formatPickupLocation = ({ hostelName, sellerRoomNumber }) => {
  const parts = [];
  if (hostelName && hostelName.trim()) {
    parts.push(hostelName.trim());
  }
  if (sellerRoomNumber && sellerRoomNumber.trim()) {
    parts.push(`Room ${sellerRoomNumber.trim()}`);
  }
  return parts.length > 0 ? parts.join(', ') : 'Room details unavailable';
};

export const getInitials = (fullName = '') => {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'S';
};
