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
      label: 'Log',
      icon: IconPlus,
      isAction: true,
    },
    { href: '/articles', label: 'Articles', icon: IconArticle },
    { href: '/stats', label: 'Stats', icon: IconChartBar },
  ];

  return (
    <nav
      aria-label="Mobile navigation bar"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#FAF6F7]/95 backdrop-blur-lg border-t border-[#EBDDE2] shadow-[0_-6px_24px_-6px_rgba(62,34,44,0.1)] px-2 pt-1.5 pb-safe"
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
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white shadow-md ring-4 ring-[#FAF6F7]"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  <Icon size={20} strokeWidth={2} />
                </span>
                <span className="mt-0.5 text-[10px] font-sans font-medium text-[#804B5B] tracking-wide">
                  Log Read
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-colors active:scale-95 ${
                isActive ? 'text-[#804B5B] font-semibold' : 'text-[#8C7078] font-medium'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                  isActive ? 'bg-[#F4E9EC] text-[#9C6273]' : 'text-[#B37B8B]'
                }`}
              >
                <Icon size={17} strokeWidth={isActive ? 2 : 1.65} />
              </span>
              <span className="text-[10px] font-sans tracking-wide mt-0.5">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
