import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, UserPlus } from 'lucide-react';
import { registerSchema } from '@/types/validation';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';
import { Card } from '@/components/ui';
import type { z } from 'zod';

type RegisterFormValues = z.input<typeof registerSchema>;

export function RegisterPage() {
  const { colleges, register: registerAccount } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'STUDENT',
      collegeId: colleges[0]?.id || '',
      department: 'Computer Science',
      degree: 'B.Tech',
      graduationYear: 2027,
    },
  });

  const selectedRole = watch('role');
  const selectedCollegeId = watch('collegeId');
  const selectedCollege = colleges.find((c) => c.id === selectedCollegeId) || colleges[0];

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    const res = await registerAccount({
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      role: values.role,
      collegeId: values.collegeId,
      department: values.department,
      degree: values.degree,
      graduationYear: Number(values.graduationYear),
      currentCompanyName: values.currentCompanyName,
      currentDesignation: values.currentDesignation,
    });
    if (!res.ok || !res.data) {
      setServerError(res.error || 'Registration failed.');
      return;
    }
    pushToast(
      'Account created',
      res.data.verificationStatus === 'PENDING'
        ? 'Your account is queued for graduation/admin verification.'
        : 'Welcome to AlumniBridge!'
    );
    navigate(res.data.role === 'ALUMNI' ? '/dashboard/alumni' : '/dashboard/student');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-xl">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-violet-700 to-blue-600 text-sm font-extrabold text-white">
            AB
          </div>
          <span className="font-display text-xl font-extrabold text-slate-900">
            AlumniBridge
          </span>
        </Link>

        <Card className="p-6 sm:p-8">
          <h1 className="text-xl font-bold text-slate-900">Create your institutional account</h1>
          <p className="mt-1 text-sm text-slate-600">
            Join your verified college network as a current student or alumnus.
          </p>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>Verification Policy:</strong> Email registration alone never grants verified
              alumni status. Alumni accounts require graduation record matching or College Admin
              approval before appearing in the directory.
            </p>
          </div>

          {serverError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">I am registering as</label>
                <select
                  {...register('role')}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  <option value="STUDENT">Current Student</option>
                  <option value="ALUMNI">Alumni / Graduate</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Institution</label>
                <select
                  {...register('collegeId')}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {colleges.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  {...register('fullName')}
                  placeholder="Rama Krishna"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email ({selectedCollege?.domains[0] || 'college.edu'} preferred)
                </label>
                <input
                  type="email"
                  {...register('email')}
                  placeholder={`name@${selectedCollege?.domains[0] || 'nexalum.edu'}`}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Department</label>
                <select
                  {...register('department')}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {(selectedCollege?.departments || ['Computer Science']).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Degree</label>
                <input
                  {...register('degree')}
                  placeholder="B.Tech"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Graduation Year
                </label>
                <input
                  type="number"
                  {...register('graduationYear')}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            {selectedRole === 'ALUMNI' && (
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Current Company
                  </label>
                  <input
                    {...register('currentCompanyName')}
                    placeholder="e.g. Amazon, Microsoft"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Current Designation
                  </label>
                  <input
                    {...register('currentDesignation')}
                    placeholder="e.g. Senior Software Engineer"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <input
                  type="password"
                  {...register('password')}
                  placeholder="Min 8 chars, 1 upper, 1 digit"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Confirm Password
                </label>
                <input
                  type="password"
                  {...register('confirmPassword')}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-violet-700 hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
