import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { usePlatform } from '@/store/platformStore';
import { Card } from '@/components/ui';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = usePlatform();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    const res = await requestPasswordReset(email);
    if (!res.ok) {
      setError(res.error || 'Could not send reset email.');
      return;
    }
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <h1 className="text-xl font-bold text-slate-900">Reset your password</h1>
        <p className="mt-1 text-sm text-slate-600">
          We will trigger a Firebase password reset link to your registered address.
        </p>

        {sent ? (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-semibold">
              <MailCheck className="h-4 w-4" /> Check your inbox
            </div>
            <p className="mt-1 text-xs">
              If an account exists for {email}, password reset instructions have been sent.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@nexalum.edu"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Send Reset Link
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="mt-5 block text-center text-xs font-semibold text-violet-700 hover:underline"
        >
          ← Back to Sign In
        </Link>
      </Card>
    </div>
  );
}
