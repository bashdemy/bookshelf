'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  IconHome,
  IconBooks,
  IconArticle,
  IconChartBar,
  IconPlus,
} from '@tabler/icons-react';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  const navItems = [
    { href: '/', label: 'Home', icon: IconHome },
    { href: '/books', label: 'Books', icon: IconBooks },
    {
      href: isAuthenticated ? '/add' : '/login?callbackUrl=/add',
      label: 'Log Read',
      icon: IconPlus,
      isAction: true,
    },
    { href: '/articles', label: 'Articles', icon: IconArticle },
    { href: '/stats', label: 'Stats', icon: IconChartBar },
  ];

  return (
    <nav
      aria-label="Mobile navigation bar"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-xl border-t border-pink-200/80 shadow-[0_-4px_20px_-4px_rgba(236,72,153,0.12)] px-2 pt-1.5 pb-safe"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          if (item.isAction) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group relative -top-3 flex flex-col items-center justify-center transition-transform active:scale-95"
                title={isAuthenticated ? 'Log a new read' : 'Sign in to log reads'}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-pink-600 text-white shadow-lg shadow-pink-500/35 ring-4 ring-white">
                  <Icon size={22} strokeWidth={2.5} className="group-hover:rotate-90 transition-transform duration-300" />
                </span>
                <span className="mt-0.5 text-[10px] font-sans font-bold text-pink-700 tracking-tight">
                  Log Read
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all active:scale-95 ${
                isActive
                  ? 'text-pink-600 font-bold'
                  : 'text-pink-900/60 hover:text-pink-900 font-medium'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
                  isActive
                    ? 'bg-pink-100 text-pink-600 shadow-2xs'
                    : 'text-pink-400 group-hover:text-pink-600'
                }`}
              >
                <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
              </span>
              <span className="text-[10px] font-sans tracking-tight mt-0.5">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
