// Sign-up page
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { BoltIcon } from '@heroicons/react/24/outline';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const { user, loading, redirectLoading, signUp, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, go straight to dashboard
  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await signUp(form.email, form.password, form.name);
      router.replace('/dashboard');
    } catch (err) {
      const msg = err.message.replace('Firebase: ', '').replace(/ \(auth\/.*\)\.?/, '');
      toast.error(msg || 'Sign-up failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = () => {
    try {
      signInWithGoogle(); // triggers redirect — page navigates away
    } catch {
      toast.error('Could not start Google sign-in.');
    }
  };

  // Show loader while checking auth or during Google redirect
  if (loading || redirectLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Signing you in…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head><title>Sign up — ReachFlow</title></Head>
      <Toaster position="top-right" />

      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <Link href="/" className="flex items-center gap-2.5 mb-8">
          <span className="flex items-center justify-center w-9 h-9 bg-violet-600 rounded-xl">
            <BoltIcon className="w-5 h-5 text-white" />
          </span>
          <span className="text-xl font-bold text-gray-900">ReachFlow</span>
        </Link>

        <div className="w-full max-w-md bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
            <p className="text-sm text-gray-500 mt-1">Start sending smarter outreach today</p>
          </div>

          {/* Google button */}
          <button
            onClick={handleGoogle}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors shadow-sm mb-4"
          >
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100" />
            </div>
            <div className="relative flex justify-center">
              <span className="text-xs text-gray-400 bg-white px-2">or</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full name" type="text" placeholder="Jane Doe" value={form.name} onChange={set('name')} required />
            <Input label="Email address" type="email" placeholder="you@company.com" value={form.email} onChange={set('email')} required />
            <Input label="Password" type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} required />
            <Button type="submit" className="w-full" loading={submitting}>
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/login" className="text-violet-600 font-medium hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
