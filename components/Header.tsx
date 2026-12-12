'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { IconLogout, IconLogin, IconSparkles } from '@tabler/icons-react';
import Navigation from './Navigation';
import AuthPrompt from './AuthPrompt';

export default function Header() {
  const { data: session, status } = useSession();
  const isAuthenticated = !!session;

  async function handleSignOut() {
    await signOut({ callbackUrl: '/' });
  }

  const profileHref = session?.user?.username ? `/u/${session.user.username}` : undefined;

  return (
    <>
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          borderColor: 'rgba(235, 221, 226, 0.9)',
          background: 'rgba(250, 246, 247, 0.86)',
          boxShadow: '0 2px 16px -6px rgba(62, 34, 44, 0.06)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-6 lg:gap-10">
              <Link
                href="/"
                className="group flex items-center gap-2.5 transition-opacity hover:opacity-90"
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#FAF6F7] shadow-sm"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  <IconSparkles size={15} strokeWidth={1.8} />
                </span>
                <span className="font-serif text-[25px] font-medium tracking-[-0.01em] text-[#2E1F24] group-hover:text-[#9C6273] transition-colors">
                  Bookshelf
                </span>
              </Link>
              <div className="hidden md:flex items-center">
                <Navigation />
              </div>
            </div>

            {status === 'loading' ? (
              <div className="px-3 py-1.5 text-xs font-sans text-[#987E87] animate-pulse">
                Loading…
              </div>
            ) : isAuthenticated ? (
              <div className="flex items-center gap-2 sm:gap-2.5">
                {profileHref ? (
                  <Link
                    href={profileHref}
                    title="View your public bookshelf"
                    className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-[#F4E9EC] border border-[#EBDDE2] bg-white/95 group"
                  >
                    {session.user?.image ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={session.user.image}
                        alt={session.user.name || 'User'}
                        className="h-7 w-7 rounded-full object-cover ring-1 ring-[#D7B9C3]"
                      />
                    ) : (
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-sans font-medium text-white"
                        style={{ background: 'var(--gradient-primary)' }}
                      >
                        {(session.user?.displayName || session.user?.username || 'U').charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="text-xs font-sans font-medium text-[#4A2934] group-hover:text-[#2E1F24] transition-colors max-w-[84px] sm:max-w-none truncate">
                      {session.user?.displayName || session.user?.username || 'User'}
                    </span>
                  </Link>
                ) : (
                  <span className="text-xs font-sans font-medium text-[#4A2934] max-w-[84px] sm:max-w-none truncate">
                    {session.user?.displayName || session.user?.username || 'User'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  title="Sign Out"
                  className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-sans font-medium text-[#6C525B] bg-white/90 hover:bg-[#F4E9EC] border border-[#EBDDE2] hover:text-[#2E1F24] transition-colors"
                >
                  <IconLogout size={13} className="text-[#9C6273]" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="whimsical-btn-primary text-xs py-2 px-4"
              >
                <IconLogin size={14} strokeWidth={1.8} />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>
      {!isAuthenticated && status !== 'loading' && <AuthPrompt />}
    </>
  );
}
