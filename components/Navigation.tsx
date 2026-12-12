'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface NavigationItem {
  href: string;
  label: string;
  requiresAuth?: boolean;
}

const navigationItems: NavigationItem[] = [
  { href: '/', label: 'Home' },
  { href: '/books', label: 'Books' },
  { href: '/articles', label: 'Articles' },
  { href: '/stats', label: 'Stats' },
  { href: '/add', label: 'Log Read', requiresAuth: true },
];

export default function Navigation() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  return (
    <nav aria-label="Primary navigation" className="flex items-center gap-7">
      {navigationItems.map((item) => {
        const isActive = pathname === item.href;
        const isDisabled = !!(item.requiresAuth && !isAuthenticated);

        if (isDisabled) {
          return (
            <div key={item.href} className="group relative inline-block">
              <span className="cursor-not-allowed text-[13px] font-sans font-normal tracking-wide text-[#B49BA3]/70">
                {item.label}
              </span>
              <div className="absolute top-full left-1/2 z-50 mt-2.5 hidden -translate-x-1/2 whitespace-nowrap rounded-lg px-3 py-1.5 text-[11px] font-sans group-hover:block bg-[#2E1F24] text-[#FAF6F7] shadow-md">
                Sign in to log your own reads
              </div>
            </div>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group relative py-1 text-[13px] font-sans tracking-wide transition-colors duration-200 ${
              isActive
                ? 'text-[#2E1F24] font-medium'
                : 'text-[#8C7078] hover:text-[#2E1F24] font-normal'
            }`}
          >
            <span>{item.label}</span>
            <span
              className={`pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-center bg-[#B37B8B] transition-transform duration-300 ease-out ${
                isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
