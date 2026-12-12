import Link from 'next/link';
import {
  IconBooks,
  IconChartBar,
  IconUser,
  IconArrowRight,
} from '@tabler/icons-react';
import { getReadingItemStats, getReadingItemsByUser } from '@/lib/reading-items';
import ReadingItemCard from '@/components/ReadingItemCard';
import InteractiveBookshelf from '@/components/InteractiveBookshelf';
import { getCurrentUser } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const user = await getCurrentUser();
  const userId = user?.id || 'bashdemy';
  const [stats, allItems] = await Promise.all([
    getReadingItemStats(userId),
    getReadingItemsByUser(userId),
  ]);
  const recentItems = allItems.slice(0, 6);

  const navCards = [
    {
      href: '/books',
      Icon: IconBooks,
      eyebrow: 'Chapter I',
      title: 'The Book Stacks',
      body: `Browse and search all ${stats.bookCount} books`,
    },
    {
      href: '/stats',
      Icon: IconChartBar,
      eyebrow: 'Chapter II',
      title: 'Reading Habits',
      body: 'Pace, page counts, and favorite genres',
    },
    {
      href: user?.username ? `/u/${user.username}` : '/login',
      Icon: IconUser,
      eyebrow: 'Chapter III',
      title: user ? 'Reader Profile' : 'Reader Login',
      body: user ? `Signed in as @${user.username}` : 'Sign in to add books and log reads',
    },
  ];

  const heroHeader = (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-baseline sm:justify-between border-b border-[#EBDDE2] pb-4">
      <h1 className="font-serif italic font-normal text-4xl sm:text-5xl xl:text-[54px] leading-[1.04] tracking-[-0.015em] text-[#2E1F24]">
        bashdemy&apos;s Bookshelf
      </h1>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-7 font-sans shrink-0">
        {[
          { value: stats.bookCount, label: 'books', href: '/books' },
          { value: stats.totalPages.toLocaleString(), label: 'pages read', href: '/stats' },
          { value: stats.articleCount, label: 'articles', href: '/articles' },
        ].map((s, idx) => (
          <div key={s.label} className="flex items-center gap-5 sm:gap-7">
            {idx > 0 && (
              <span className="h-3 w-px bg-[#E0CCD3] select-none hidden sm:inline-block" aria-hidden="true" />
            )}
            <Link
              href={s.href}
              className="group relative inline-flex items-baseline gap-1.5 py-0.5 transition-transform duration-300 ease-out hover:-translate-y-0.5"
            >
              <span className="font-serif font-medium text-xl sm:text-2xl text-[#2E1F24] tabular-nums transition-all duration-300 ease-out group-hover:text-[#9C6273] group-hover:scale-105 origin-bottom">
                {s.value}
              </span>
              <span className="text-xs text-[#8C7078] font-medium tracking-wide transition-colors duration-300 group-hover:text-[#4A2934]">
                {s.label}
              </span>
              <span className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#C4A46E] to-transparent transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <main className="w-full px-5 sm:px-8 lg:px-12 pt-5 pb-12 space-y-16 sm:space-y-20">
      <section className="w-full">
        <InteractiveBookshelf heroSlot={heroHeader} />
      </section>

      <section className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-3">
        {navCards.map(({ href, Icon, eyebrow, title, body }) => (
          <Link
            key={title}
            href={href}
            className="whimsical-card group flex items-center justify-between p-5 sm:p-7"
          >
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-sans font-medium uppercase tracking-[0.16em] text-[#9C6273] mb-1.5">
                <Icon size={13} strokeWidth={1.8} />
                <span>{eyebrow}</span>
              </p>
              <h3 className="font-serif text-2xl font-medium text-[#2E1F24] group-hover:text-[#9C6273] transition-colors">
                {title}
              </h3>
              <p className="mt-1 font-sans text-xs text-[#8C7078]">{body}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4E9EC] text-[#804B5B] border border-[#EBDDE2] group-hover:bg-[#A66B7B] group-hover:text-white group-hover:border-transparent transition-all shrink-0 group-hover:translate-x-0.5">
              <IconArrowRight size={15} strokeWidth={1.8} />
            </span>
          </Link>
        ))}
      </section>

      {recentItems.length > 0 && (
        <section className="space-y-8">
          <div className="flex items-end justify-between border-b border-[#EBDDE2] pb-4">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#2E1F24]">
              Fresh Off the Shelf
            </h2>
            <Link
              href="/books"
              className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[#804B5B] hover:text-[#2E1F24] transition-colors"
            >
              <span>Explore all {stats.bookCount} books</span>
              <IconArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {recentItems.map((item) => (
              <ReadingItemCard key={item.id} item={item} canEdit={!!user} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
