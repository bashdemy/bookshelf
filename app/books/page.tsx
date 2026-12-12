import { getBooksByUser } from '@/lib/reading-items';
import ReadingSection from '@/components/ReadingSection';
import InteractiveBookshelf from '@/components/InteractiveBookshelf';
import { getCurrentUser } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

export default async function BooksPage() {
  const user = await getCurrentUser();
  const userId = user?.id || 'bashdemy';
  const books = await getBooksByUser(userId);

  return (
    <main className="w-full px-5 sm:px-8 lg:px-12 pt-5 pb-12 space-y-14">
      <InteractiveBookshelf />

      <ReadingSection
        title="Every Book on the Shelf"
        items={books}
        singularLabel="book"
        pluralLabel="books"
        canEdit={!!user}
      />
    </main>
  );
}
