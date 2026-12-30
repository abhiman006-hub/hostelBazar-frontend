import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Store,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { registerSchema } from '../utils/validators';
import { applyServerFieldErrors, showErrorToast } from '../utils/errorHandler';

export default function Register() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values) => {
    try {
      await registerAccount(values);
      toast.success('Account created! Welcome to HostelBazaar.');
      navigate('/', { replace: true });
    } catch (err) {
      const normalized = showErrorToast(err, 'Registration failed. Please try again.');
      applyServerFieldErrors(normalized, setError);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left brand panel (desktop) */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 top-12 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg">
            <Store className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            Hostel<span className="text-indigo-400">Bazaar</span>
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            One student account. Buy and sell effortlessly.
          </h1>
          <p className="text-base leading-relaxed text-slate-300">
            Join your hostel&apos;s private marketplace in under a minute. List unused gear or reserve essentials from nearby rooms.
          </p>

          <ul className="space-y-3 text-sm text-slate-200">
            {[
              'List items with photos, prices, and your room number',
              'Atomic reservations prevent double-booking',
              'Track pickups, cancellations, and completed handovers',
              'Zero commission, zero delivery charges',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          Every transaction takes place physically inside the hostel.
        </p>
      </div>

      {/* Right registration form */}
      <div className="flex w-full flex-col justify-center px-4 py-12 sm:px-6 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Store className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Hostel<span className="text-indigo-600">Bazaar</span>
            </span>
          </div>

          <div className="card p-7 shadow-card sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Create your account
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Register as a student to browse and list items in your hostel.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="fullName" className="label-text">
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g., Rahul Kumar"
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
                <label htmlFor="email" className="label-text">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@college.edu"
                  className={`input-field ${errors.email ? 'input-error' : ''}`}
                  disabled={isSubmitting}
                  {...register('email')}
                />
                {errors.email ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="password" className="label-text">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    className={`input-field pr-10 ${errors.password ? 'input-error' : ''}`}
                    disabled={isSubmitting}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="label-text">
                  Confirm password
                </label>
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`}
                  disabled={isSubmitting}
                  {...register('confirmPassword')}
                />
                {errors.confirmPassword ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary mt-2 w-full py-3"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
