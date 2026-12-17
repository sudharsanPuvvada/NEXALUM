import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { loginSchema } from '@/types/validation';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import { Card } from '@/components/ui';
import type { z } from 'zod';

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, switchDemoUser } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const redirectForRole = (role: string) => {
    if (role === 'ALUMNI') navigate('/dashboard/alumni');
    else if (role === 'ADMIN' || role === 'SUPER_ADMIN') navigate('/dashboard/admin');
    else navigate('/dashboard/student');
  };

  const onSubmit = async (values: LoginValues) => {
    setErrorMsg(null);
    const res = await login(values.email, values.password);
    if (!res.ok || !res.data) {
      setErrorMsg(res.error || 'Sign in failed.');
      return;
    }
    pushToast('Welcome back', `Signed in as ${res.data.fullName}`);
    redirectForRole(res.data.role);
  };

  const demoAccounts = [
    {
      id: 'user-student-1',
      role: 'STUDENT',
      name: 'Aarav Sharma (Sample Student)',
      email: 'aarav.sharma@nexalum.edu',
    },
    {
      id: 'user-alumni-1',
      role: 'ALUMNI',
      name: 'Priya Nair (Sample Senior SDE @ Amazon)',
      email: 'priya.nair@alumni.nexalum.edu',
    },
    {
      id: 'user-admin-1',
      role: 'ADMIN',
      name: 'Dr. Meera Kulkarni (College Admin)',
      email: 'placement.admin@nexalum.edu',
    },
    {
      id: 'user-superadmin-1',
      role: 'SUPER_ADMIN',
      name: 'Siddharth Menon (Super Admin)',
      email: 'superadmin@alumnibridge.io',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-violet-700 to-blue-600 text-sm font-extrabold text-white">
            AB
          </div>
          <span className="font-display text-xl font-extrabold text-slate-900">
            AlumniBridge
          </span>
        </Link>

        <Card className="p-6 sm:p-8">
          <h1 className="text-xl font-bold text-slate-900">Sign in to your campus network</h1>
          <p className="mt-1 text-sm text-slate-600">
            Authenticated via Firebase Auth or sample campus accounts.
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Email Address</label>
              <input
                type="email"
                {...register('email')}
                placeholder="you@nexalum.edu"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-hidden"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-violet-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                {...register('password')}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-hidden"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            New to AlumniBridge?{' '}
            <Link to="/register" className="font-semibold text-violet-700 hover:underline">
              Create student or alumni account
            </Link>
          </p>
        </Card>

        {/* Quick Sample Demo Mode Switcher */}
        <Card className="mt-5 border-violet-200/80 bg-violet-50/40 p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-violet-800 uppercase">
            <ShieldCheck className="h-4 w-4" />
            Instant Sample Demo Access
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Clearly labeled sample accounts let you inspect every role without waiting for email
            approval:
          </p>
          <div className="mt-3 grid gap-2">
            {demoAccounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  switchDemoUser(acc.id);
                  pushToast('Switched to sample profile', acc.name, 'info');
                  redirectForRole(acc.role);
                }}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs transition-colors hover:border-violet-300 hover:bg-violet-50/60"
              >
                <div>
                  <p className="font-semibold text-slate-900">{acc.name}</p>
                  <p className="text-[11px] text-slate-500">{acc.email}</p>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                  {acc.role}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="h-3.5 w-3.5" />
            Sample records are strictly isolated from live verified Firebase accounts.
          </p>
        </Card>
      </div>
    </div>
  );
}
