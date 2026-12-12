import { getArticlesByUser } from '@/lib/reading-items';
import ReadingSection from '@/components/ReadingSection';
import { getCurrentUser } from '@/lib/auth-helpers';
import { IconSparkles } from '@tabler/icons-react';

export const dynamic = 'force-dynamic';

export default async function ArticlesPage() {
  const user = await getCurrentUser();
  const userId = user?.id || 'bashdemy';
  const articles = await getArticlesByUser(userId);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#EBDDE2] pb-6">
        <div className="pastel-pill mb-3">
          <IconSparkles size={12} className="text-[#C4A46E]" />
          <span>Articles & Longforms</span>
        </div>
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
