import { notFound } from 'next/navigation';
import { getUserByUsername, getCurrentUser } from '@/lib/auth-helpers';
import { getBooksByUser, getArticlesByUser } from '@/lib/reading-items';
import StatsSection from '@/components/StatsSection';
import ReadingSection from '@/components/ReadingSection';
import InteractiveBookshelf from '@/components/InteractiveBookshelf';

export const dynamic = 'force-dynamic';

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profileUser = await getUserByUsername(username);

  if (!profileUser) {
    notFound();
  }

  const currentUser = await getCurrentUser();
  const isOwner = Boolean(currentUser?.id && currentUser.id === profileUser.id);

  const [books, articles] = await Promise.all([
    getBooksByUser(profileUser.id),
    getArticlesByUser(profileUser.id),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="whimsical-card flex flex-col items-start justify-between gap-4 p-5 sm:p-7 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          {profileUser.avatar_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={profileUser.avatar_url}
              alt={profileUser.display_name}
              className="h-14 w-14 rounded-full object-cover ring-2 ring-[#E8D5DB]"
            />
          ) : (
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full text-2xl font-medium font-serif text-white shadow-sm"
              style={{ background: 'var(--gradient-primary)' }}
            >
              {profileUser.display_name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="pastel-pill mb-1.5">
              <span>Reader Profile</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium font-serif tracking-tight text-[#2E1F24]">
              {profileUser.display_name}&apos;s Bookshelf
            </h1>
            {profileUser.username && (
              <p className="text-xs font-sans text-[#8C7078]">
                @{profileUser.username}
              </p>
            )}
          </div>
        </div>

        <div
          className="rounded-full px-4 py-1.5 text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-white shadow-xs"
          style={{ background: 'var(--gradient-primary)' }}
        >
          {isOwner ? 'Your Bookshelf' : 'Public Shelf'}
        </div>
      </div>

      <div>
        <StatsSection books={books} articles={articles} />
      </div>

      <div>
        <InteractiveBookshelf />
      </div>

      <ReadingSection
        title="Books on the Shelf"
        items={books}
        singularLabel="book"
        pluralLabel="books"
        canEdit={isOwner}
      />

      <ReadingSection
        title="Cataloged Articles"
        items={articles}
        singularLabel="article"
        pluralLabel="articles"
        canEdit={isOwner}
      />
    </main>
  );
}
