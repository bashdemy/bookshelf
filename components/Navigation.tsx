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
  type TablerIcon,
} from '@tabler/icons-react';

interface NavigationItem {
  href: string;
  label: string;
  icon: TablerIcon;
  requiresAuth?: boolean;
}

const navigationItems: NavigationItem[] = [
  { href: '/', label: 'Home', icon: IconHome },
  { href: '/books', label: 'Books', icon: IconBooks },
  { href: '/articles', label: 'Articles', icon: IconArticle },
  { href: '/stats', label: 'Stats', icon: IconChartBar },
  { href: '/add', label: 'Log Read', icon: IconPlus, requiresAuth: true },
];

export default function Navigation() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  return (
    <nav
      aria-label="Primary navigation"
      className="flex items-center gap-0.5 rounded-full p-1 border border-[#EBDDE2] bg-white/85 shadow-xs"
    >
      {navigationItems.map((item) => {
        const isActive = pathname === item.href;
        const isDisabled = !!(item.requiresAuth && !isAuthenticated);
        const Icon = item.icon;

        if (isDisabled) {
          return (
            <div key={item.href} className="group relative inline-block">
              <span className="inline-flex items-center gap-1.5 cursor-not-allowed rounded-full px-3.5 py-1.5 text-xs font-sans font-medium text-[#987E87]/60">
                <Icon size={14} strokeWidth={1.7} />
                <span>{item.label}</span>
              </span>
              <div className="absolute top-full left-1/2 z-50 mt-2 hidden -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-sans group-hover:block bg-[#2E1F24] text-[#FAF6F7] shadow-lg border border-[#6C525B]/40">
                Sign in to log your own reads
              </div>
            </div>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-sans transition-all duration-200 ${
              isActive
                ? 'text-white font-medium shadow-xs'
                : 'text-[#6C525B] hover:text-[#2E1F24] hover:bg-[#F4E9EC]/80 font-medium'
            }`}
            style={isActive ? { background: 'var(--gradient-primary)' } : undefined}
          >
            <Icon
              size={14}
              strokeWidth={1.8}
              className={isActive ? 'text-white' : 'text-[#B37B8B]'}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
