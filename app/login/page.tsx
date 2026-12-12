'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { IconSparkles } from '@tabler/icons-react';

const fieldClass =
  'w-full bg-[#FAF6F7] px-3.5 py-2.5 text-xs font-sans rounded-xl border border-[#EBDDE2] text-[#2E1F24] placeholder:text-[#A88D96] focus:border-[#C395A3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E8D5DB]/70 transition-all';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const [mode, setMode] = useState<'signin' | 'register' | 'reset'>('signin');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);

    const cleanUsername = username.trim().toLowerCase();

    try {
      if (mode === 'reset') {
        const resetRes = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: cleanUsername,
            newPassword: password,
          }),
        });

        const resetData = await resetRes.json();
        if (!resetRes.ok) {
          throw new Error(resetData.error || 'Failed to reset password');
        }

        setSuccessMsg('Password updated. Signing you in…');
      } else if (mode === 'register') {
        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: cleanUsername,
            displayName: displayName.trim() || cleanUsername,
            password,
          }),
        });

        const regData = await regRes.json();
        if (!regRes.ok) {
          throw new Error(regData.error || 'Failed to create account');
        }
      }

      const res = await signIn('credentials', {
        username: cleanUsername,
        password,
        redirect: false,
      });

      if (res?.error) {
        throw new Error('Invalid username or password');
      }

      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during authentication');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="whimsical-card w-full max-w-sm p-6 sm:p-9">
      <div className="mb-6 text-center">
        <div className="pastel-pill mb-3">
          <IconSparkles size={11} className="text-[#C4A46E]" />
          <span>Reader Salon</span>
        </div>
        <h1 className="text-3xl font-medium font-serif tracking-tight text-[#2E1F24]">
          Reader Sign In
        </h1>
        <p className="mt-1.5 text-xs font-sans text-[#8C7078]">
          {mode === 'signin'
            ? 'Sign in to log and curate your own reads'
            : mode === 'register'
            ? 'Create your personal reader profile'
            : 'Reset your reader access credentials'}
        </p>
      </div>

      <div className="mb-5 flex rounded-full p-1 bg-[#F4E9EC] border border-[#EBDDE2]">
        {(
          [
            { id: 'signin', label: 'Sign In' },
            { id: 'register', label: 'New Reader' },
            { id: 'reset', label: 'Reset' },
          ] as const
        ).map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMode(id);
              setError(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 rounded-full py-1.5 text-xs font-sans font-medium transition-all ${
              mode === id ? 'text-white shadow-xs' : 'text-[#6C525B] hover:text-[#2E1F24]'
            }`}
            style={mode === id ? { background: 'var(--gradient-primary)' } : undefined}
          >
            {label}
          </button>
        ))}
      </div>

      {successMsg && (
        <div className="mb-4 rounded-xl border border-[#CBD9D0] bg-[#F2F7F4] p-2.5 text-xs font-sans text-[#466353]">
          {successMsg}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-[#DFB9C2] bg-[#FAF0F2] p-2.5 text-xs font-sans text-[#804B5B]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="username" className="mb-1.5 block text-xs font-sans font-medium text-[#4A2934]">
            Username *
          </label>
          <input
            id="username"
            type="text"
            required
            autoCapitalize="none"
            autoCorrect="off"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g., maria"
            className={fieldClass}
          />
        </div>

        {mode === 'register' && (
          <div>
            <label htmlFor="displayName" className="mb-1.5 block text-xs font-sans font-medium text-[#4A2934]">
              Display Name (optional)
            </label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Maria"
              className={fieldClass}
            />
          </div>
        )}

        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs font-sans font-medium text-[#4A2934]">
            Password *
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
            className={fieldClass}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !username.trim() || !password}
          className="whimsical-btn-primary mt-2 w-full text-xs py-2.5 disabled:opacity-50"
        >
          {isSubmitting
            ? mode === 'signin'
              ? 'Authenticating…'
              : mode === 'register'
              ? 'Creating profile…'
              : 'Updating password…'
            : mode === 'signin'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Reader Profile'
              : 'Reset & Sign In'}
        </button>
      </form>

      <div className="mt-5 text-center text-xs">
        <Link href="/" className="font-sans text-[#8C7078] hover:text-[#2E1F24] transition-colors">
          ← Return to bookshelf
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="text-xs font-sans text-[#987E87]">Loading…</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
