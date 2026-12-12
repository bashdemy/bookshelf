'use client';

import StatsCard from './StatsCard';
import { ReadingItem } from '@/types';
import {
  IconBooks,
  IconArticle,
  IconFileText,
  IconStarFilled,
  IconSparkles,
  IconHeart,
} from '@tabler/icons-react';
import {
  calculateTotalPages,
  calculateAveragePagesPerBook,
  calculateAverageRating,
  calculateGenreBreakdown,
  calculateTagBreakdown,
  calculateRatingDistribution,
  calculateMonthlyActivity,
  getReadingHighlights,
} from '@/utils/statistics';
import { formatReadDate } from '@/utils/date';

interface StatsSectionProps {
  books: ReadingItem[];
  articles: ReadingItem[];
}

export default function StatsSection({ books, articles }: StatsSectionProps) {
  const totalPages = calculateTotalPages(books);
  const avgPagesPerBook = calculateAveragePagesPerBook(books);
  const allItems = [...books, ...articles];
  const averageRating = calculateAverageRating(allItems);
  const genreBreakdown = calculateGenreBreakdown(allItems);
  const tagBreakdown = calculateTagBreakdown(allItems);
  const ratingDistribution = calculateRatingDistribution(allItems);
  const monthlyActivity = calculateMonthlyActivity(allItems);
  const highlights = getReadingHighlights(books, articles);

  const maxMonthlyTotal = Math.max(...monthlyActivity.map((m) => m.total), 1);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatsCard
          title="Books Read"
          value={books.length}
          subtitle={avgPagesPerBook > 0 ? `Avg ${avgPagesPerBook} pages / book` : 'Physical & digital'}
          icon={<IconBooks size={18} strokeWidth={1.7} className="text-[#9C6273]" />}
        />
        <StatsCard
          title="Articles Saved"
          value={articles.length}
          subtitle="Essays & longforms"
          icon={<IconArticle size={18} strokeWidth={1.7} className="text-[#8E768A]" />}
        />
        <StatsCard
          title="Total Pages"
          value={totalPages.toLocaleString()}
          subtitle="Leaves turned so far"
          icon={<IconFileText size={18} strokeWidth={1.7} className="text-[#A66B7B]" />}
        />
        <StatsCard
          title="Average Rating"
          value={averageRating > 0 ? averageRating.toFixed(1) : '—'}
          subtitle={`${highlights.topRatedCount} five-star favorites`}
          icon={<IconStarFilled size={18} className="text-[#C4A46E]" />}
        />
      </div>

      {allItems.length > 0 && (
        <>
          {/* Highlights Row */}
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
            {highlights.longestBook && (
              <div className="whimsical-card p-5 sm:p-6">
                <div className="pastel-pill mb-2.5">
                  <IconSparkles size={11} className="text-[#C4A46E]" />
                  <span>The Longest Volume</span>
                </div>
                <h3 className="text-xl font-medium font-serif text-[#2E1F24] tracking-tight">
                  {highlights.longestBook.title}
                </h3>
                <p className="mt-1 text-xs font-sans text-[#6C525B] tabular-nums">
                  {highlights.longestBook.author ? `by ${highlights.longestBook.author} · ` : ''}
                  <span className="font-semibold text-[#804B5B]">
                    {highlights.longestBook.pages?.toLocaleString()} pages
                  </span>
                </p>
              </div>
            )}

            {highlights.mostRecentItem && (
              <div className="whimsical-card p-5 sm:p-6">
                <div className="pastel-pill mb-2.5">
                  <IconHeart size={11} className="text-[#B37B8B]" />
                  <span>Most Recent Finish</span>
                </div>
                <h3 className="text-xl font-medium font-serif text-[#2E1F24] tracking-tight">
                  {highlights.mostRecentItem.title}
                </h3>
                <p className="mt-1 text-xs font-sans text-[#6C525B]">
                  {highlights.mostRecentItem.type === 'book' ? 'Book' : 'Article'} · Completed{' '}
                  <span className="font-medium text-[#4A2934]">
                    {formatReadDate(highlights.mostRecentItem.readDate)}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Reading Activity Timeline */}
          {monthlyActivity.length > 0 && (
            <div className="whimsical-card p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#F1E6EA] pb-4">
                <div>
                  <h3 className="text-lg font-medium font-serif text-[#2E1F24] flex items-center gap-2">
                    <IconSparkles size={15} className="text-[#C4A46E]" />
                    <span>Reading Velocity</span>
                  </h3>
                  <p className="text-xs font-sans text-[#8C7078] mt-0.5">
                    Monthly reading pace over time
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-sans font-medium text-[#6C525B]">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#B37B8B]" />
                    Books
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#9D8395]" />
                    Articles
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {monthlyActivity.map((month) => {
                  const bookWidth = (month.books / maxMonthlyTotal) * 100;
                  const articleWidth = (month.articles / maxMonthlyTotal) * 100;
                  return (
                    <div key={month.monthKey} className="flex items-center gap-3 text-xs font-sans">
                      <span className="w-16 sm:w-20 shrink-0 font-medium text-[#6C525B] text-[11px] sm:text-xs truncate">
                        {month.label}
                      </span>
                      <div className="flex h-4 sm:h-4.5 flex-1 overflow-hidden rounded-full p-0.5 bg-[#F4E9EC] border border-[#EBDDE2]">
                        {month.books > 0 && (
                          <div
                            style={{ width: `${bookWidth}%` }}
                            className="h-full bg-gradient-to-r from-[#C395A3] to-[#9C6273] rounded-full"
                            title={`${month.books} book(s)`}
                          />
                        )}
                        {month.articles > 0 && (
                          <div
                            style={{ width: `${articleWidth}%` }}
                            className="h-full bg-gradient-to-r from-[#B396A6] to-[#8C7284] rounded-full"
                            title={`${month.articles} article(s)`}
                          />
                        )}
                      </div>
                      <span className="w-8 sm:w-10 shrink-0 text-right font-medium text-[#2E1F24] tabular-nums">
                        {month.total}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Genre Breakdown & Rating Distribution */}
          <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-2">
            <div className="whimsical-card p-5 sm:p-7">
              <h3 className="text-lg font-medium font-serif text-[#2E1F24] flex items-center gap-2">
                <IconSparkles size={15} className="text-[#C4A46E]" />
                <span>Favorite Genres</span>
              </h3>
              <p className="mb-4 text-xs font-sans text-[#8C7078] mt-0.5">
                Subjects and themes explored most often
              </p>

              {genreBreakdown.length === 0 ? (
                <p className="text-xs font-sans text-[#987E87] italic">No genres recorded yet.</p>
              ) : (
                <div className="space-y-3.5">
                  {genreBreakdown.map((g) => (
                    <div key={g.genre} className="font-sans">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium capitalize text-[#4A2934]">{g.genre}</span>
                        <span className="text-[#8C7078] tabular-nums">
                          {g.count} ({g.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4E9EC]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#C395A3] to-[#9C6273]"
                          style={{ width: `${g.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="whimsical-card p-5 sm:p-7">
              <h3 className="text-lg font-medium font-serif text-[#2E1F24] flex items-center gap-2">
                <IconSparkles size={15} className="text-[#C4A46E]" />
                <span>Star Ratings</span>
              </h3>
              <p className="mb-4 text-xs font-sans text-[#8C7078] mt-0.5">
                Rating distribution across the library
              </p>

              <div className="space-y-3.5">
                {ratingDistribution.map((r) => (
                  <div key={r.rating} className="flex items-center gap-3 text-xs font-sans">
                    <span className="w-20 shrink-0 flex items-center text-[#C4A46E]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <IconStarFilled key={i} size={13} />
                      ))}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F4E9EC]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#DEC390] to-[#B69358]"
                        style={{ width: `${r.percentage}%` }}
                      />
                    </div>
                    <span className="w-16 shrink-0 text-right font-medium text-[#6C525B] tabular-nums">
                      {r.count} ({r.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Tags */}
          {tagBreakdown.length > 0 && (
            <div className="whimsical-card p-5 sm:p-7">
              <h3 className="text-lg font-medium font-serif text-[#2E1F24] flex items-center gap-2">
                <IconSparkles size={15} className="text-[#C4A46E]" />
                <span>Tags & Themes</span>
              </h3>
              <p className="mb-4 text-xs font-sans text-[#8C7078] mt-0.5">
                Recurring motifs across books and articles
              </p>
              <div className="flex flex-wrap gap-2">
                {tagBreakdown.map((t) => (
                  <span
                    key={t.tag}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-sans font-medium bg-[#FAF6F7] text-[#4A2934] border border-[#EBDDE2]"
                  >
                    <span>#{t.tag}</span>
                    <span className="rounded-full px-1.5 py-0.2 text-[10px] font-medium bg-[#F4E9EC] text-[#804B5B] tabular-nums">
                      {t.count}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
