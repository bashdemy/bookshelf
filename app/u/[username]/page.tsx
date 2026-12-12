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
    <main className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-10 sm:py-14 space-y-14">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#EBDDE2] pb-6 sm:flex-row sm:items-end">
        <div className="flex items-center gap-4">
          {profileUser.avatar_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={profileUser.avatar_url}
              alt={profileUser.display_name}
              className="h-12 w-12 rounded-full object-cover ring-1 ring-[#E8D5DB]"
            />
          ) : (
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full text-xl font-medium font-serif text-white"
              style={{ background: 'var(--gradient-primary)' }}
            >
              {profileUser.display_name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-3xl sm:text-4xl font-medium font-serif tracking-tight text-[#2E1F24]">
              {profileUser.display_name}&apos;s Bookshelf
            </h1>
            {profileUser.username && (
              <p className="text-xs font-sans text-[#8C7078]">
                @{profileUser.username}
              </p>
            )}
          </div>
        </div>

        <span className="text-[11px] font-sans uppercase tracking-[0.16em] text-[#987E87]">
          {isOwner ? 'Your bookshelf' : 'Public shelf'}
        </span>
      </div>

      <div>
        <StatsSection books={books} articles={articles} variant="compact" />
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
        title="Saved Essays"
        items={articles}
        singularLabel="essay"
        pluralLabel="essays"
        canEdit={isOwner}
        layout="editorial"
      />
    </main>
  );
}
