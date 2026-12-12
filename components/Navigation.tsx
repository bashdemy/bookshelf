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
  { href: '/add', label: 'Log read', requiresAuth: true },
];

export default function Navigation() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  return (
    <nav aria-label="Primary navigation" className="flex items-center gap-9 lg:gap-10">
      {navigationItems.map((item) => {
        const isActive = pathname === item.href;
        const isDisabled = !!(item.requiresAuth && !isAuthenticated);

        if (isDisabled) {
          return (
            <span
              key={item.href}
              title="Sign in to log reads"
              className="cursor-not-allowed text-[13px] font-sans font-normal tracking-wide text-[#B49BA3]/60"
            >
              {item.label}
            </span>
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
