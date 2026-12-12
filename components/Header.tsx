'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import Navigation from './Navigation';
import AuthPrompt from './AuthPrompt';

export default function Header() {
  const { data: session, status } = useSession();
  const isAuthenticated = !!session;

  async function handleSignOut() {
    await signOut({ callbackUrl: '/' });
  }

  const profileHref = session?.user?.username ? `/u/${session.user.username}` : undefined;
  const userLabel = session?.user?.displayName || session?.user?.username || 'Reader';

  return (
    <>
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          borderColor: 'rgba(235, 221, 226, 0.75)',
          background: 'rgba(250, 246, 247, 0.88)',
        }}
      >
        <div className="w-full px-5 sm:px-8 lg:px-12">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8 lg:gap-12">
              <Link
                href="/"
                className="font-serif text-[26px] font-medium tracking-[-0.015em] text-[#2E1F24] hover:text-[#9C6273] transition-colors"
              >
                Bookshelf
              </Link>
              <div className="hidden md:flex items-center">
                <Navigation />
              </div>
            </div>

            {status === 'loading' ? (
              <span className="text-xs font-sans text-[#987E87]">Loading…</span>
            ) : isAuthenticated ? (
              <div className="flex items-center gap-5 text-[13px] font-sans">
                {profileHref ? (
                  <Link
                    href={profileHref}
                    title="View your public bookshelf"
                    className="group relative py-1 font-medium text-[#4A2934] hover:text-[#9C6273] transition-colors max-w-[110px] sm:max-w-none truncate"
                  >
                    <span>{userLabel}</span>
                    <span className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-[#B37B8B] transition-transform duration-300 group-hover:scale-x-100" />
                  </Link>
                ) : (
                  <span className="font-medium text-[#4A2934] max-w-[110px] sm:max-w-none truncate">
                    {userLabel}
                  </span>
                )}
                <span className="h-3 w-px bg-[#E0CCD3]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-[#8C7078] hover:text-[#2E1F24] transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="group relative py-1 text-[13px] font-sans font-medium tracking-wide text-[#4A2934] hover:text-[#9C6273] transition-colors"
              >
                <span>Sign In</span>
                <span className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-[#B37B8B] transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            )}
          </div>
        </div>
      </header>
      {!isAuthenticated && status !== 'loading' && <AuthPrompt />}
    </>
  );
}
