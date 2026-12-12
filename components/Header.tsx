'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import Navigation from './Navigation';

export default function Header() {
  const { data: session, status } = useSession();
  const isAuthenticated = !!session;

  async function handleSignOut() {
    await signOut({ callbackUrl: '/' });
  }

  const profileHref = session?.user?.username ? `/u/${session.user.username}` : undefined;
  const userLabel = session?.user?.displayName || session?.user?.username || 'Reader';

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        borderColor: 'rgba(235, 221, 226, 0.45)',
        background: 'rgba(250, 246, 247, 0.82)',
      }}
    >
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex h-[70px] sm:h-[76px] items-center justify-between">
          <div className="flex items-center gap-10 lg:gap-16">
            <Link
              href="/"
              className="font-serif italic text-[27px] sm:text-[29px] font-normal tracking-[-0.02em] text-[#2E1F24] hover:text-[#9C6273] transition-colors duration-300"
            >
              Bookshelf
            </Link>
            <div className="hidden md:flex items-center">
              <Navigation />
            </div>
          </div>

          {status === 'loading' ? (
            <span className="text-xs font-sans text-[#987E87]">…</span>
          ) : isAuthenticated ? (
            <div className="flex items-center gap-6 text-[13px] font-sans">
              {profileHref ? (
                <Link
                  href={profileHref}
                  title="View your public bookshelf"
                  className="group relative py-1 font-normal text-[#4A2934] hover:text-[#9C6273] transition-colors duration-300 max-w-[120px] sm:max-w-none truncate"
                >
                  <span>{userLabel}</span>
                  <span className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-[#B37B8B] transition-transform duration-300 ease-out group-hover:scale-x-100" />
                </Link>
              ) : (
                <span className="font-normal text-[#4A2934] max-w-[120px] sm:max-w-none truncate">
                  {userLabel}
                </span>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="text-[#8C7078] hover:text-[#2E1F24] transition-colors duration-300 cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="group relative py-1 text-[13px] font-sans font-normal tracking-[0.02em] text-[#6C525B] hover:text-[#2E1F24] transition-colors duration-300"
            >
              <span>Sign in</span>
              <span className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-[#B37B8B] transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
