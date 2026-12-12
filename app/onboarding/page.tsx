'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { IconSparkles } from '@tabler/icons-react';

const fieldClass =
  'w-full bg-[#FAF6F7] px-3.5 py-2.5 text-xs font-sans rounded-xl border border-[#EBDDE2] text-[#2E1F24] placeholder:text-[#A88D96] focus:border-[#C395A3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E8D5DB]/70 transition-all';

export default function OnboardingPage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      if (!displayName && (session.user.displayName || session.user.name)) {
        setDisplayName(session.user.displayName || session.user.name || '');
      }
      if (!username) {
        if (session.user.username) {
          setUsername(session.user.username);
        } else if (session.user.email) {
          const suggested = session.user.email
            .split('@')[0]
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, '')
            .slice(0, 20);
          if (suggested.length >= 3) {
            setUsername(suggested);
          }
        }
      }
    }
  }, [session, displayName, username]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, displayName }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to complete profile');
      }

      await update();
      router.refresh();
      window.location.href = '/';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValidUsername = (u: string) => /^[a-z0-9_-]{3,20}$/.test(u);

  return (
    <main className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="whimsical-card w-full p-6 sm:p-9">
        <div className="pastel-pill mb-3">
          <IconSparkles size={11} className="text-[#C4A46E]" />
          <span>Profile Setup</span>
        </div>
        <h1 className="mb-1 text-3xl font-medium font-serif tracking-tight text-[#2E1F24]">
          Reader Profile Setup
        </h1>
        <p className="mb-6 text-xs font-sans text-[#8C7078]">
          Choose your reader handle and public bookshelf display name
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-[#DFB9C2] bg-[#FAF0F2] p-2.5 text-xs font-sans text-[#804B5B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-xs font-sans font-medium text-[#4A2934]">
              Reader Handle *
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              required
              pattern="[a-z0-9_-]{3,20}"
              className={fieldClass}
              placeholder="e.g., maria"
            />
            <p className="mt-1 text-[11px] font-sans text-[#987E87]">
              3–20 characters: lowercase letters, numbers, hyphens, underscores
            </p>
          </div>

          <div>
            <label htmlFor="displayName" className="mb-1.5 block text-xs font-sans font-medium text-[#4A2934]">
              Display Name *
            </label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              className={fieldClass}
              placeholder="e.g., Maria K."
            />
            <p className="mt-1 text-[11px] font-sans text-[#987E87]">
              How your name will appear on your bookshelf
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !isValidUsername(username) || !displayName.trim()}
            className="whimsical-btn-primary w-full text-xs py-2.5 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving…' : 'Complete Profile'}
          </button>
        </form>
      </div>
    </main>
  );
}
