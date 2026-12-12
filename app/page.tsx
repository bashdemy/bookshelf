import Link from 'next/link';
import {
  IconBooks,
  IconChartBar,
  IconUser,
  IconArrowRight,
  IconSparkles,
  IconHeart,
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
  const totalPages = stats.totalPages;
  const recentItems = allItems.slice(0, 6);

  const navCards = [
    {
      href: '/books',
      Icon: IconBooks,
      eyebrow: 'Chapter I',
      title: 'The Book Stacks',
      body: `Browse and search all ${stats.bookCount} volumes`,
    },
    {
      href: '/stats',
      Icon: IconChartBar,
      eyebrow: 'Chapter II',
      title: 'Reading Habits',
      body: 'Pace, leaf counts, and favorite genres',
    },
    {
      href: user?.username ? `/u/${user.username}` : '/login',
      Icon: IconUser,
      eyebrow: 'Chapter III',
      title: user ? 'Reader Profile' : 'Reader Login',
      body: user ? `Signed in as @${user.username}` : 'Sign in to add books and log reads',
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8 space-y-12 sm:space-y-20">
      {/* Refined Editorial Hero */}
      <section className="mx-auto max-w-3xl pt-4 sm:pt-8 pb-2 text-center">
        <div className="pastel-pill mb-4 animate-fadeIn">
          <IconSparkles size={12} className="text-[#C4A46E]" />
          <span>Personal Literary Archive</span>
        </div>

        <h1 className="font-serif italic font-normal text-5xl sm:text-6xl md:text-7xl leading-[1.06] tracking-[-0.015em] text-[#2E1F24] px-2">
          bashdemy&apos;s Bookshelf
        </h1>

        {/* Refined Stat Pills */}
        <div className="mx-auto mt-7 sm:mt-9 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 font-sans">
          {[
            { value: stats.bookCount, label: 'volumes' },
            { value: totalPages.toLocaleString(), label: 'pages read' },
            { value: '8 cubbies', label: 'on the shelf' },
          ].map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 border border-[#EBDDE2] shadow-xs"
            >
              <span className="font-serif font-medium text-lg sm:text-xl text-[#2E1F24] tabular-nums">
                {s.value}
              </span>
              <span className="text-[11px] sm:text-xs text-[#8C7078] font-medium">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Living Bookshelf + 3D Rotating Pedestal */}
      <section className="w-full">
        <InteractiveBookshelf />
      </section>

      {/* Chapter Cards */}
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

      {/* Recent Reads Section */}
      {recentItems.length > 0 && (
        <section className="space-y-8">
          <div className="text-center">
            <div className="pastel-pill mb-2.5">
              <IconHeart size={11} className="text-[#B37B8B]" />
              <span>Recently Cataloged</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#2E1F24]">
              Fresh Off the Shelf
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {recentItems.map((item) => (
              <ReadingItemCard key={item.id} item={item} canEdit={!!user} />
            ))}
          </div>

          <div className="text-center pt-2">
            <Link
              href="/books"
              className="whimsical-btn-secondary text-xs py-2.5 px-6"
            >
              <span>Explore all {stats.bookCount} books</span>
              <IconArrowRight size={14} />
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
