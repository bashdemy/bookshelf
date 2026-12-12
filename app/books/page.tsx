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
    <main className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 pt-8 sm:pt-10 pb-16 space-y-24">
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
