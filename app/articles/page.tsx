import { getArticlesByUser } from '@/lib/reading-items';
import ReadingSection from '@/components/ReadingSection';
import { getCurrentUser } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

export default async function ArticlesPage() {
  const user = await getCurrentUser();
  const userId = user?.id || 'bashdemy';
  const articles = await getArticlesByUser(userId);

  return (
    <main className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-10 sm:py-16">
      <ReadingSection
        title="Essays & Rabbit Holes"
        subtitle="Online essays, technical write-ups, and favorite late-night reads saved with personal notes."
        items={articles}
        singularLabel="essay"
        pluralLabel="essays"
        canEdit={!!user}
        layout="editorial"
        isPageTitle
      />
    </main>
  );
}
