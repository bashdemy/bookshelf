import { getBooksByUser, getArticlesByUser } from '@/lib/reading-items';
import StatsSection from '@/components/StatsSection';
import { getCurrentUserId } from '@/lib/auth-helpers';
import { IconSparkles } from '@tabler/icons-react';

export const dynamic = 'force-dynamic';

export default async function StatsPage() {
  const userId = await getCurrentUserId();
  const books = await getBooksByUser(userId);
  const articles = await getArticlesByUser(userId);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#EBDDE2] pb-6">
        <div className="pastel-pill mb-3">
          <IconSparkles size={12} className="text-[#C4A46E]" />
          <span>Reading Statistics</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-medium font-serif tracking-[-0.015em] text-[#2E1F24]">
          Reading Habits & Velocity
        </h1>
        <p className="mt-1.5 text-sm font-sans text-[#6C525B] max-w-2xl">
          A portrait of reading pace, page counts, favorite genres, and ratings across the library.
        </p>
      </div>
      <StatsSection books={books} articles={articles} />
    </main>
  );
}
