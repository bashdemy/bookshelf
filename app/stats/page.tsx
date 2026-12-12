import { getBooksByUser, getArticlesByUser } from '@/lib/reading-items';
import StatsSection from '@/components/StatsSection';
import { getCurrentUserId } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

export default async function StatsPage() {
  const userId = await getCurrentUserId();
  const [books, articles] = await Promise.all([
    getBooksByUser(userId),
    getArticlesByUser(userId),
  ]);

  return (
    <main className="w-full">
      <StatsSection books={books} articles={articles} variant="book" />
    </main>
  );
}
