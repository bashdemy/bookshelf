import { getArticlesByUser } from '@/lib/reading-items';
import ReadingSection from '@/components/ReadingSection';
import { getCurrentUser } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

export default async function ArticlesPage() {
  const user = await getCurrentUser();
  const userId = user?.id || 'bashdemy';
  const articles = await getArticlesByUser(userId);

  return (
    <main className="w-full px-5 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-8">
      <div className="border-b border-[#EBDDE2] pb-6">
        <h1 className="text-3xl sm:text-4xl font-medium font-serif tracking-[-0.015em] text-[#2E1F24]">
          Essays & Rabbit Holes
        </h1>
        <p className="mt-1.5 text-sm font-sans text-[#6C525B] max-w-2xl">
          Online essays, technical write-ups, and favorite late-night reads saved with personal notes.
        </p>
      </div>

      <ReadingSection
        title="Saved Articles"
        items={articles}
        singularLabel="article"
        pluralLabel="articles"
        canEdit={!!user}
      />
    </main>
  );
}
