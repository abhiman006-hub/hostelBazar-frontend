import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Package,
  Shield,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/user.service';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '../utils/constants';
import { profileSchema } from '../utils/validators';
import { formatDate } from '../utils/formatCurrency';
import { applyServerFieldErrors, showErrorToast } from '../utils/errorHandler';
import UserAvatar from '../components/common/UserAvatar';
import DashboardCard from '../components/dashboard/DashboardCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [stats, setStats] = useState({
    listingsCount: 0,
    purchasesCount: 0,
    salesCount: 0,
    activeReservationsCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [removeAvatar, setRemoveAvatar] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName || '',
    },
  });

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await userService.getProfile();
      if (data.user) {
        updateUser(data.user);
        reset({ fullName: data.user.fullName });
      }
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      showErrorToast(err, 'Could not load profile details.');
    } finally {
      setIsLoading(false);
    }
  }, [updateUser, reset]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [avatarFile]);

  const handleAvatarPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error('Avatar image must be 5 MB or smaller.');
      return;
    }
    setAvatarFile(file);
    setRemoveAvatar(false);
  };

  const onSubmit = async (values) => {
    try {
      const formData = new FormData();
      formData.append('fullName', values.fullName.trim());
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      } else if (removeAvatar) {
        formData.append('removeAvatar', 'true');
      }

      const data = await userService.updateProfile(formData);
      updateUser(data.user);
      setAvatarFile(null);
      setRemoveAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Profile updated successfully.');
    } catch (err) {
      const normalized = showErrorToast(err, 'Failed to update profile.');
      applyServerFieldErrors(normalized, setError);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading profile..." />
      </div>
    );
  }

  const displayUser = {
    ...user,
    avatar: removeAvatar ? '' : avatarPreview || user?.avatar,
  };
  const hasAvatar = Boolean(avatarPreview || (!removeAvatar && user?.avatar?.url));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your student account details and view your HostelBazaar activity.
        </p>
      </div>

      {/* Activity stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Link to="/my-listings" className="transition-transform hover:-translate-y-0.5">
          <DashboardCard
            label="Active Listings"
            value={stats.listingsCount}
            icon={Package}
            tone="indigo"
          />
        </Link>
        <Link to="/my-purchases" className="transition-transform hover:-translate-y-0.5">
          <DashboardCard
            label="Purchases"
            value={stats.purchasesCount}
            icon={ShoppingBag}
            tone="violet"
          />
        </Link>
        <Link to="/my-sales" className="transition-transform hover:-translate-y-0.5">
          <DashboardCard
            label="Completed Sales"
            value={stats.salesCount}
            icon={CheckCircle2}
            tone="emerald"
          />
        </Link>
        <DashboardCard
          label="Open Pickups"
          value={stats.activeReservationsCount}
          icon={Clock}
          tone="amber"
        />
      </div>

      {/* Profile edit card */}
      <div className="card p-6 shadow-card sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <div className="flex flex-col items-start gap-5 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
            <UserAvatar user={displayUser} size="xl" />
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">{user?.fullName}</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold capitalize text-indigo-700">
                  <Shield className="h-3 w-3" />
                  {user?.role || 'student'}
                </span>
                <span>Joined {formatDate(user?.createdAt)}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarPick}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSubmitting}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {hasAvatar ? 'Change Photo' : 'Upload Photo'}
                </button>
                {hasAvatar ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarFile(null);
                      setRemoveAvatar(true);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="label-text">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                className={`input-field ${errors.fullName ? 'input-error' : ''}`}
                disabled={isSubmitting}
                {...register('fullName')}
              />
              {errors.fullName ? (
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.fullName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="profile-email" className="label-text">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input-field pl-9"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Email is used to sign in and cannot be changed here.
              </p>
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button type="submit" disabled={isSubmitting} className="btn-primary min-w-[140px]">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Profile'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
