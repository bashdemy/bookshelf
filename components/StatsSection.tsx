'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { IconStarFilled, IconArrowDown } from '@tabler/icons-react';
import { ReadingItem } from '@/types';
import {
  calculateTotalPages,
  calculateAveragePagesPerBook,
  calculateAverageRating,
  calculateGenreBreakdown,
  calculateRatingDistribution,
  calculateMonthlyActivity,
  getReadingHighlights,
} from '@/utils/statistics';
import { formatReadDate } from '@/utils/date';
import { GOLD_FOIL_RULE } from './BookSpine';

interface StatsSectionProps {
  books: ReadingItem[];
  articles: ReadingItem[];
  variant?: 'book' | 'compact';
}

function clamp(v: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, v));
}

function segment(p: number, start: number, end: number): number {
  return clamp((p - start) / (end - start), 0, 1);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const CHAPTERS = [
  { id: 'cover', label: 'Cover', progress: 0 },
  { id: 'deconstruct', label: 'Deconstruct', progress: 0.085 },
  { id: 'overview', label: 'Overview', progress: 0.35 },
  { id: 'velocity', label: 'Velocity & Genres', progress: 0.58 },
  { id: 'ratings', label: 'Ratings', progress: 0.8 },
  { id: 'finis', label: 'Finis', progress: 0.99 },
];

export default function StatsSection({
  books,
  articles,
  variant = 'book',
}: StatsSectionProps) {
  const totalPages = calculateTotalPages(books);
  const avgPagesPerBook = calculateAveragePagesPerBook(books);
  const allItems = [...books, ...articles];
  const averageRating = calculateAverageRating(allItems);
  const genreBreakdown = calculateGenreBreakdown(allItems);
  const ratingDistribution = calculateRatingDistribution(allItems);
  const monthlyActivity = calculateMonthlyActivity(allItems);
  const highlights = getReadingHighlights(books, articles);
  const maxMonthlyTotal = Math.max(...monthlyActivity.map((m) => m.total), 1);

  if (variant === 'compact') {
    return (
      <section className="space-y-8 border-y border-[#EBDDE2] py-8">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {[
            { label: 'Books read', value: books.length, note: avgPagesPerBook ? `Avg ${avgPagesPerBook} pp` : '' },
            { label: 'Pages read', value: totalPages.toLocaleString(), note: 'Across all volumes' },
            { label: 'Articles', value: articles.length, note: 'Saved essays' },
            {
              label: 'Avg rating',
              value: averageRating > 0 ? averageRating.toFixed(1) : '—',
              note: `${highlights.topRatedCount} five-star`,
            },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-[11px] font-sans uppercase tracking-[0.14em] text-[#987E87]">
                {stat.label}
              </p>
              <p className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-[#2E1F24] tabular-nums">
                {stat.value}
              </p>
              {stat.note && <p className="mt-0.5 text-xs font-sans text-[#8C7078]">{stat.note}</p>}
            </div>
          ))}
        </div>

        {(highlights.longestBook || highlights.mostRecentItem) && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-4 border-t border-[#F1E6EA]">
            {highlights.longestBook && (
              <div>
                <p className="text-[11px] font-sans uppercase tracking-[0.14em] text-[#987E87]">
                  Longest read
                </p>
                <p className="mt-1 font-serif text-xl font-medium text-[#2E1F24]">
                  {highlights.longestBook.title}
                </p>
                <p className="text-xs font-sans text-[#6C525B] tabular-nums">
                  {highlights.longestBook.author ? `${highlights.longestBook.author} · ` : ''}
                  {highlights.longestBook.pages?.toLocaleString()} pages
                </p>
              </div>
            )}
            {highlights.mostRecentItem && (
              <div>
                <p className="text-[11px] font-sans uppercase tracking-[0.14em] text-[#987E87]">
                  Most recent finish
                </p>
                <p className="mt-1 font-serif text-xl font-medium text-[#2E1F24]">
                  {highlights.mostRecentItem.title}
                </p>
                <p className="text-xs font-sans text-[#6C525B]">
                  {formatReadDate(highlights.mostRecentItem.readDate)}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  return (
    <ScrollBookStats
      books={books}
      articles={articles}
      allItems={allItems}
      totalPages={totalPages}
      avgPagesPerBook={avgPagesPerBook}
      averageRating={averageRating}
      genreBreakdown={genreBreakdown}
      ratingDistribution={ratingDistribution}
      monthlyActivity={monthlyActivity}
      highlights={highlights}
      maxMonthlyTotal={maxMonthlyTotal}
    />
  );
}

interface ScrollBookStatsProps {
  books: ReadingItem[];
  articles: ReadingItem[];
  allItems: ReadingItem[];
  totalPages: number;
  avgPagesPerBook: number;
  averageRating: number;
  genreBreakdown: ReturnType<typeof calculateGenreBreakdown>;
  ratingDistribution: ReturnType<typeof calculateRatingDistribution>;
  monthlyActivity: ReturnType<typeof calculateMonthlyActivity>;
  highlights: ReturnType<typeof getReadingHighlights>;
  maxMonthlyTotal: number;
}

function ScrollBookStats({
  books,
  articles,
  allItems,
  totalPages,
  avgPagesPerBook,
  averageRating,
  genreBreakdown,
  ratingDistribution,
  monthlyActivity,
  highlights,
  maxMonthlyTotal,
}: ScrollBookStatsProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [stageScale, setStageScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight - 160;
      const scaleW = (vw - 36) / 760;
      const scaleH = vh / 510;
      setStageScale(Math.min(1.06, Math.max(0.42, Math.min(scaleW, scaleH))));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let current = 0;

    const getTargetProgress = () => {
      const el = trackRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return 0;
      return clamp(-rect.top / scrollable, 0, 1);
    };

    const tick = () => {
      const target = getTargetProgress();
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.0004) current = target;
      setProgress(current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const jumpToProgress = (targetProgress: number) => {
    const el = trackRef.current;
    if (!el) return;
    const topOffset = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = el.offsetHeight - window.innerHeight;
    const targetY = topOffset + scrollable * targetProgress;
    const lenis = (
      window as Window & {
        __lenis?: { scrollTo: (y: number, opts?: { duration?: number }) => void };
      }
    ).__lenis;
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  // Phase 1: Book Deconstruction (layers separate in Z depth, then reassemble cleanly)
  const deconstructOut = easeInOutCubic(segment(progress, 0.01, 0.09));
  const deconstructIn = easeInOutCubic(segment(progress, 0.1, 0.17));
  const explode = deconstructOut * (1 - deconstructIn);

  // Phase 2-5: Sequential physical page turns (0deg -> -180deg around left spine hinge)
  const coverTurn = easeInOutCubic(segment(progress, 0.17, 0.32));
  const leaf1Turn = easeInOutCubic(segment(progress, 0.39, 0.54));
  const leaf2Turn = easeInOutCubic(segment(progress, 0.61, 0.76));
  const backTurn = easeInOutCubic(segment(progress, 0.82, 0.96));

  const angle0 = -180 * coverTurn;
  const angle1 = -180 * leaf1Turn;
  const angle2 = -180 * leaf2Turn;
  const angle3 = -180 * backTurn;

  // Dynamic centering: closed cover centered (-170px), open spread centered (0px), closed back centered (+170px)
  const pageW = 360;
  const pageH = 490;
  const shiftX = -pageW / 2 + (pageW / 2) * coverTurn + (pageW / 2) * backTurn;

  // Subtle 3D editorial camera choreography across scroll
  const closedTiltX = (1 - coverTurn) * 10 + backTurn * 10;
  const deconstructTiltX = explode * 16;
  const deconstructTiltY = explode * -30;
  const closedTiltY = (1 - coverTurn) * -14 + backTurn * 14;
  const cameraRotX = closedTiltX + deconstructTiltX + (1 - Math.abs(coverTurn - 0.5) * 2) * 3;
  const cameraRotY = closedTiltY + deconstructTiltY;

  // Dynamic z-indices so turned sheets stack cleanly on the left without z-fighting
  const z0 = angle0 > -90 ? 40 : 10;
  const z1 = angle1 > -90 ? 30 : 20;
  const z2 = angle2 > -90 ? 20 : 30;
  const z3 = angle3 > -90 ? 10 : 40;

  // Layer separation along Z during deconstruction
  const explodeZ0 = explode * 66 + (angle0 > -90 ? 3 : -3);
  const explodeZ1 = explode * 24 + (angle1 > -90 ? 2 : -2);
  const explodeZ2 = explode * -18 + (angle2 > -90 ? 1 : -1);
  const explodeZ3 = explode * -60 + (angle3 > -90 ? 0 : -0.5);

  const activeChapter =
    progress < 0.04
      ? 'cover'
      : progress < 0.17
      ? 'deconstruct'
      : progress < 0.46
      ? 'overview'
      : progress < 0.69
      ? 'velocity'
      : progress < 0.88
      ? 'ratings'
      : 'finis';

  const topGenre = genreBreakdown[0];
  const fiveStarPct =
    allItems.length > 0 ? Math.round((highlights.topRatedCount / allItems.length) * 100) : 0;

  return (
    <div ref={trackRef} className="relative w-full h-[460vh]">
      <div className="sticky top-16 sm:top-[70px] h-[calc(100vh-4rem)] sm:h-[calc(100vh-70px)] w-full flex flex-col items-center justify-between overflow-hidden px-4 py-5 sm:py-7">
        {/* Quiet top editorial caption */}
        <div className="flex w-full max-w-4xl items-center justify-between text-xs font-sans text-[#8C7078]">
          <span className="font-serif italic text-base sm:text-lg text-[#2E1F24]">
            Reading Stats
          </span>
          <span className="tabular-nums text-[11px] uppercase tracking-[0.18em]">
            {activeChapter === 'cover'
              ? 'Scroll to open'
              : activeChapter === 'deconstruct'
              ? 'Deconstructing'
              : activeChapter === 'overview'
              ? 'Pages i – ii'
              : activeChapter === 'velocity'
              ? 'Pages iii – iv'
              : activeChapter === 'ratings'
              ? 'Pages v – vi'
              : 'Finis'}
          </span>
        </div>

        {/* 3D Scroll-Choreographed Book Stage */}
        <div
          className="relative flex flex-1 w-full items-center justify-center"
          style={{ perspective: '1800px' }}
        >
          {/* Ambient warm glow beneath the book */}
          <div
            className="pointer-events-none absolute h-[420px] w-[520px] rounded-full blur-3xl transition-opacity duration-300"
            style={{
              opacity: 0.45 + explode * 0.4,
              background:
                'radial-gradient(circle, rgba(236, 206, 216, 0.72) 0%, rgba(244, 229, 200, 0.42) 48%, transparent 74%)',
            }}
          />

          {/* Scaled Book Root */}
          <div
            style={{
              transform: `scale(${stageScale})`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className="relative"
              style={{
                width: pageW * 2,
                height: pageH,
                transformStyle: 'preserve-3d',
                transform: `translateX(${shiftX}px) rotateX(${cameraRotX.toFixed(2)}deg) rotateY(${cameraRotY.toFixed(2)}deg)`,
                willChange: 'transform',
              }}
            >
              {/* Subtle deconstructed floating satin ribbon bookmark */}
              <div
                className="pointer-events-none absolute left-1/2 -bottom-9 w-4 h-16 -translate-x-1/2"
                style={{
                  transform: `translateZ(${explode * -38}px) translateY(${explode * 16}px)`,
                  opacity: 1 - backTurn * 0.8,
                  background: 'linear-gradient(180deg, #C792A1 0%, #965C6D 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)',
                  boxShadow: '0 8px 16px rgba(62, 34, 44, 0.2)',
                }}
              />

              {/* Central Spine Binding Line (visible during open spreads & deconstruction) */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-5 -translate-x-1/2 rounded-xs"
                style={{
                  transform: `translateZ(${explode * -26}px)`,
                  opacity: clamp(coverTurn * 1.4 - backTurn * 0.9, 0, 1),
                  background:
                    'linear-gradient(90deg, rgba(62,34,44,0.14) 0%, rgba(156,98,115,0.22) 50%, rgba(62,34,44,0.14) 100%)',
                }}
              />

              {/* ==================== SHEET 3: BACK BOARD & PAGE VI ==================== */}
              <div
                className="absolute top-0 left-1/2"
                style={{
                  width: pageW,
                  height: pageH,
                  zIndex: z3,
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  transform: `translateZ(${explodeZ3}px) rotateY(${angle3.toFixed(2)}deg)`,
                  willChange: 'transform',
                }}
              >
                {/* Front: Page vi (Colophon & Summary) */}
                <PaperPage side="right" folio="vi">
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#987E87]">
                        Colophon
                      </p>
                      <h3 className="mt-1 font-serif italic text-3xl text-[#2E1F24]">
                        Notes on the Shelf
                      </h3>
                      <div className="my-5 h-px w-full bg-[#EAE0E3]" />

                      <div className="space-y-4 font-sans text-xs text-[#5C444D]">
                        <div className="flex items-baseline justify-between border-b border-dotted border-[#DECED3] pb-2">
                          <span className="text-[#8C7078]">Total cataloged reads</span>
                          <span className="font-serif text-xl text-[#2E1F24] tabular-nums">
                            {allItems.length}
                          </span>
                        </div>
                        {topGenre && (
                          <div className="flex items-baseline justify-between border-b border-dotted border-[#DECED3] pb-2">
                            <span className="text-[#8C7078]">Most read genre</span>
                            <span className="font-serif text-lg text-[#2E1F24]">
                              {topGenre.genre}
                            </span>
                          </div>
                        )}
                        <div className="flex items-baseline justify-between border-b border-dotted border-[#DECED3] pb-2">
                          <span className="text-[#8C7078]">Five-star favorites</span>
                          <span className="font-serif text-xl text-[#2E1F24] tabular-nums">
                            {highlights.topRatedCount}{' '}
                            <span className="font-sans text-[11px] text-[#987E87]">
                              ({fiveStarPct}%)
                            </span>
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between pb-1">
                          <span className="text-[#8C7078]">Average book length</span>
                          <span className="font-serif text-xl text-[#2E1F24] tabular-nums">
                            {avgPagesPerBook || '—'}{' '}
                            <span className="font-sans text-[11px] text-[#987E87]">pages</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 text-center">
                      <span className="text-xs text-[#C4A46E]">✦</span>
                      <p className="mt-2 font-serif italic text-sm text-[#8C7078]">
                        Keep scrolling to close the ledger
                      </p>
                    </div>
                  </div>
                </PaperPage>

                {/* Back: Closed Back Hardcover (Finis) */}
                <HardcoverFace side="back">
                  <div className="flex h-full flex-col items-center justify-between text-center py-8 px-8">
                    <span className="text-[10px] font-sans uppercase tracking-[0.26em] text-[#F4E5C2]/80">
                      bashdemy
                    </span>

                    <div className="flex flex-col items-center gap-4">
                      <span
                        className="flex h-16 w-16 items-center justify-center rounded-full border text-xl text-[#F4E5C2]"
                        style={{ borderColor: 'rgba(244, 229, 194, 0.65)' }}
                      >
                        ✦
                      </span>
                      <h3 className="font-serif italic text-4xl font-normal text-[#FDF8F2]">
                        Finis
                      </h3>
                      <span className="h-px w-14 opacity-75" style={{ background: GOLD_FOIL_RULE }} />
                      <p className="font-sans text-xs text-[#FDF8F2]/80 tabular-nums">
                        {books.length} books · {totalPages.toLocaleString()} pages · {articles.length} articles
                      </p>
                    </div>

                    <div className="flex items-center gap-5 text-xs font-sans text-[#F4E5C2]">
                      <Link href="/" className="underline underline-offset-4 hover:text-white">
                        Home
                      </Link>
                      <span className="opacity-40">·</span>
                      <Link href="/books" className="underline underline-offset-4 hover:text-white">
                        Books
                      </Link>
                      <span className="opacity-40">·</span>
                      <Link href="/articles" className="underline underline-offset-4 hover:text-white">
                        Articles
                      </Link>
                    </div>
                  </div>
                </HardcoverFace>
              </div>

              {/* ==================== SHEET 2: PAGE IV (FRONT) / PAGE V (BACK) ==================== */}
              <div
                className="absolute top-0 left-1/2"
                style={{
                  width: pageW,
                  height: pageH,
                  zIndex: z2,
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  transform: `translateZ(${explodeZ2}px) rotateY(${angle2.toFixed(2)}deg)`,
                  willChange: 'transform',
                }}
              >
                {/* Front: Page iv (Favorite Genres) */}
                <PaperPage side="right" folio="iv">
                  <div className="flex h-full flex-col">
                    <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#987E87]">
                      Chapter II
                    </p>
                    <h3 className="mt-1 font-serif italic text-3xl text-[#2E1F24]">
                      Favorite Genres
                    </h3>
                    <div className="my-4 h-px w-full bg-[#EAE0E3]" />

                    {genreBreakdown.length === 0 ? (
                      <p className="font-sans text-xs text-[#987E87] italic">No genres recorded yet.</p>
                    ) : (
                      <div className="space-y-3.5 overflow-hidden">
                        {genreBreakdown.slice(0, 8).map((g) => (
                          <div key={g.genre} className="font-sans">
                            <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                              <span className="font-medium text-[#3A252C] truncate">{g.genre}</span>
                              <span className="shrink-0 text-[11px] text-[#8C7078] tabular-nums">
                                {g.count} · {g.percentage}%
                              </span>
                            </div>
                            <div className="h-[3px] w-full bg-[#EFE5E8] overflow-hidden">
                              <div
                                className="h-full bg-[#B37B8B]"
                                style={{ width: `${g.percentage}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </PaperPage>

                {/* Back: Page v (Star Ratings) */}
                <PaperPage side="left" folio="v">
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#987E87]">
                        Chapter III
                      </p>
                      <h3 className="mt-1 font-serif italic text-3xl text-[#2E1F24]">
                        Star Ratings
                      </h3>
                      <div className="my-5 h-px w-full bg-[#EAE0E3]" />

                      <div className="space-y-5">
                        {ratingDistribution.map((r) => (
                          <div key={r.rating} className="font-sans">
                            <div className="mb-1.5 flex items-center justify-between text-xs">
                              <span className="flex items-center gap-0.5 text-[#C4A46E]">
                                {Array.from({ length: r.rating }).map((_, i) => (
                                  <IconStarFilled key={i} size={13} />
                                ))}
                              </span>
                              <span className="text-[11px] text-[#6C525B] tabular-nums">
                                {r.count} ({r.percentage}%)
                              </span>
                            </div>
                            <div className="h-[3px] w-full bg-[#EFE5E8] overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#D5B883] to-[#B38E52]"
                                style={{ width: `${r.percentage}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#EAE0E3] pt-3 flex items-baseline justify-between">
                      <span className="text-[11px] font-sans uppercase tracking-[0.14em] text-[#987E87]">
                        Overall mean
                      </span>
                      <span className="font-serif text-3xl text-[#2E1F24] tabular-nums">
                        {averageRating > 0 ? averageRating.toFixed(2) : '—'}{' '}
                        <span className="font-sans text-xs text-[#987E87]">/ 5</span>
                      </span>
                    </div>
                  </div>
                </PaperPage>
              </div>

              {/* ==================== SHEET 1: PAGE II (FRONT) / PAGE III (BACK) ==================== */}
              <div
                className="absolute top-0 left-1/2"
                style={{
                  width: pageW,
                  height: pageH,
                  zIndex: z1,
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  transform: `translateZ(${explodeZ1}px) rotateY(${angle1.toFixed(2)}deg)`,
                  willChange: 'transform',
                }}
              >
                {/* Front: Page ii (Highlights & Average Rating) */}
                <PaperPage side="right" folio="ii">
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#987E87]">
                        Milestones
                      </p>
                      <h3 className="mt-1 font-serif italic text-3xl text-[#2E1F24]">
                        Notables
                      </h3>
                      <div className="my-5 h-px w-full bg-[#EAE0E3]" />

                      <div className="space-y-6">
                        <div>
                          <p className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#987E87]">
                            Average Rating
                          </p>
                          <div className="mt-1 flex items-baseline gap-3">
                            <span className="font-serif text-5xl font-normal text-[#2E1F24] tabular-nums">
                              {averageRating > 0 ? averageRating.toFixed(1) : '—'}
                            </span>
                            <span className="text-xs font-sans text-[#8C7078]">
                              {highlights.topRatedCount} five-star favorites
                            </span>
                          </div>
                        </div>

                        {highlights.longestBook && (
                          <div className="border-t border-[#EFE5E8] pt-4">
                            <p className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#987E87]">
                              Longest Read
                            </p>
                            <p className="mt-1 font-serif text-xl font-medium leading-snug text-[#2E1F24]">
                              {highlights.longestBook.title}
                            </p>
                            <p className="mt-0.5 font-sans text-xs text-[#6C525B] tabular-nums">
                              {highlights.longestBook.author
                                ? `${highlights.longestBook.author} · `
                                : ''}
                              <span className="font-medium text-[#804B5B]">
                                {highlights.longestBook.pages?.toLocaleString()} pages
                              </span>
                            </p>
                          </div>
                        )}

                        {highlights.mostRecentItem && (
                          <div className="border-t border-[#EFE5E8] pt-4">
                            <p className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#987E87]">
                              Most Recent Finish
                            </p>
                            <p className="mt-1 font-serif text-xl font-medium leading-snug text-[#2E1F24]">
                              {highlights.mostRecentItem.title}
                            </p>
                            <p className="mt-0.5 font-sans text-xs text-[#6C525B]">
                              {formatReadDate(highlights.mostRecentItem.readDate)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </PaperPage>

                {/* Back: Page iii (Reading Velocity) */}
                <PaperPage side="left" folio="iii">
                  <div className="flex h-full flex-col">
                    <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#987E87]">
                      Chapter II
                    </p>
                    <h3 className="mt-1 font-serif italic text-3xl text-[#2E1F24]">
                      Reading Velocity
                    </h3>
                    <div className="my-4 h-px w-full bg-[#EAE0E3]" />

                    {monthlyActivity.length === 0 ? (
                      <p className="font-sans text-xs text-[#987E87] italic">No monthly activity yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {monthlyActivity.slice(-9).map((month) => {
                          const bookWidth = (month.books / maxMonthlyTotal) * 100;
                          const articleWidth = (month.articles / maxMonthlyTotal) * 100;
                          return (
                            <div
                              key={month.monthKey}
                              className="flex items-center gap-3 text-[11px] font-sans"
                            >
                              <span className="w-16 shrink-0 text-[#6C525B] truncate">
                                {month.label}
                              </span>
                              <div className="flex h-2.5 flex-1 overflow-hidden bg-[#EFE5E8]">
                                {month.books > 0 && (
                                  <div
                                    style={{ width: `${bookWidth}%` }}
                                    className="h-full bg-[#B37B8B]"
                                  />
                                )}
                                {month.articles > 0 && (
                                  <div
                                    style={{ width: `${articleWidth}%` }}
                                    className="h-full bg-[#9D8395]"
                                  />
                                )}
                              </div>
                              <span className="w-6 shrink-0 text-right font-medium text-[#2E1F24] tabular-nums">
                                {month.total}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-auto pt-4 flex items-center gap-4 text-[11px] font-sans text-[#8C7078]">
                      <span className="flex items-center gap-1.5">
                        <span className="inline-block h-2 w-2 bg-[#B37B8B]" />
                        Books
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="inline-block h-2 w-2 bg-[#9D8395]" />
                        Articles
                      </span>
                    </div>
                  </div>
                </PaperPage>
              </div>

              {/* ==================== SHEET 0: FRONT HARDCOVER & PAGE I ==================== */}
              <div
                className="absolute top-0 left-1/2"
                style={{
                  width: pageW,
                  height: pageH,
                  zIndex: z0,
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  transform: `translateZ(${explodeZ0}px) rotateY(${angle0.toFixed(2)}deg)`,
                  willChange: 'transform',
                }}
              >
                {/* Front: Collector Hardcover */}
                <HardcoverFace side="front">
                  <div className="flex h-full flex-col items-center justify-between py-10 px-8 text-center">
                    <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-[#F4E5C2]/85">
                      bashdemy&apos;s library
                    </span>

                    <div className="flex flex-col items-center gap-4">
                      <span className="text-sm text-[#F4E5C2]">✦</span>
                      <h1 className="font-serif italic text-5xl font-normal leading-[1.06] text-[#FDF8F2]">
                        Reading
                        <br />
                        Ledger
                      </h1>
                      <span className="h-px w-16 opacity-80" style={{ background: GOLD_FOIL_RULE }} />
                      <p className="font-sans text-xs tracking-wide text-[#FDF8F2]/85 tabular-nums">
                        {books.length} books · {totalPages.toLocaleString()} pages
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] font-sans tracking-[0.16em] uppercase text-[#F4E5C2]/80">
                      <span>Scroll to open</span>
                      <IconArrowDown size={12} className="animate-bounce" />
                    </div>
                  </div>
                </HardcoverFace>

                {/* Back: Page i (Overview Frontispiece) */}
                <PaperPage side="left" folio="i">
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#987E87]">
                        Chapter I
                      </p>
                      <h2 className="mt-1 font-serif italic text-3xl text-[#2E1F24]">
                        By the Numbers
                      </h2>
                      <div className="my-5 h-px w-full bg-[#EAE0E3]" />

                      <div className="grid grid-cols-1 gap-5">
                        <div>
                          <p className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#987E87]">
                            Books Read
                          </p>
                          <p className="font-serif text-5xl font-normal text-[#2E1F24] tabular-nums">
                            {books.length}
                          </p>
                        </div>

                        <div className="border-t border-[#EFE5E8] pt-4">
                          <p className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#987E87]">
                            Total Pages Turned
                          </p>
                          <p className="font-serif text-5xl font-normal text-[#2E1F24] tabular-nums">
                            {totalPages.toLocaleString()}
                          </p>
                          {avgPagesPerBook > 0 && (
                            <p className="mt-0.5 text-xs font-sans text-[#8C7078] tabular-nums">
                              Avg {avgPagesPerBook} pages per book
                            </p>
                          )}
                        </div>

                        <div className="border-t border-[#EFE5E8] pt-4">
                          <p className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#987E87]">
                            Articles Saved
                          </p>
                          <p className="font-serif text-4xl font-normal text-[#2E1F24] tabular-nums">
                            {articles.length}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </PaperPage>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Frameless Chapter Navigation & Progress Line */}
        <div className="w-full max-w-2xl space-y-2.5">
          <div className="h-px w-full bg-[#EBDDE2] overflow-hidden">
            <div
              className="h-full bg-[#B37B8B] transition-[width] duration-100 ease-out"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar text-[11px] font-sans">
            {CHAPTERS.map((chapter) => {
              const isCurrent = activeChapter === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => jumpToProgress(chapter.progress)}
                  className={`whitespace-nowrap py-1 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'font-medium text-[#2E1F24] underline decoration-[#B37B8B] underline-offset-4'
                      : 'text-[#987E87] hover:text-[#2E1F24]'
                  }`}
                >
                  {chapter.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function HardcoverFace({
  side,
  children,
}: {
  side: 'front' | 'back';
  children: React.ReactNode;
}) {
  const isBack = side === 'back';
  return (
    <div
      className="absolute inset-0 overflow-hidden select-none"
      style={{
        transform: isBack ? 'rotateY(180deg)' : undefined,
        backfaceVisibility: 'hidden',
        borderRadius: isBack ? '12px 3px 3px 12px' : '3px 12px 12px 3px',
        backgroundColor: '#B37B8B',
        backgroundImage: [
          isBack
            ? 'linear-gradient(270deg, rgba(34,18,24,0.34) 0%, rgba(34,18,24,0.12) 4%, rgba(255,250,245,0.24) 7%, transparent 15%)'
            : 'linear-gradient(90deg, rgba(34,18,24,0.34) 0%, rgba(34,18,24,0.12) 4%, rgba(255,250,245,0.26) 7%, transparent 15%)',
          'linear-gradient(135deg, rgba(255,248,236,0.24) 0%, transparent 50%, rgba(34,18,24,0.18) 100%)',
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)',
        ].join(','),
        boxShadow: '0 26px 54px -18px rgba(62, 34, 44, 0.34), inset 0 0 0 1px rgba(255,248,236,0.18)',
      }}
    >
      <div
        className="pointer-events-none absolute inset-[14px] rounded-[3px] border"
        style={{
          borderColor: 'rgba(244, 229, 194, 0.72)',
          boxShadow: 'inset 0 0 0 3px rgba(58, 34, 42, 0.1), inset 0 0 0 4px rgba(244, 229, 194, 0.32)',
        }}
      />
      <span className="pointer-events-none absolute top-[20px] left-[20px] text-[8px] text-[#F4E5C2]/80">✦</span>
      <span className="pointer-events-none absolute top-[20px] right-[20px] text-[8px] text-[#F4E5C2]/80">✦</span>
      <span className="pointer-events-none absolute bottom-[20px] left-[20px] text-[8px] text-[#F4E5C2]/80">✦</span>
      <span className="pointer-events-none absolute bottom-[20px] right-[20px] text-[8px] text-[#F4E5C2]/80">✦</span>
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

function PaperPage({
  side,
  folio,
  children,
}: {
  side: 'left' | 'right';
  folio: string;
  children: React.ReactNode;
}) {
  const isLeft = side === 'left';
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        transform: isLeft ? 'rotateY(180deg)' : undefined,
        backfaceVisibility: 'hidden',
        borderRadius: isLeft ? '10px 2px 2px 10px' : '2px 10px 10px 2px',
        backgroundColor: '#FCF8F4',
        backgroundImage: isLeft
          ? 'linear-gradient(270deg, rgba(62,34,44,0.11) 0%, rgba(62,34,44,0.03) 7%, transparent 20%)'
          : 'linear-gradient(90deg, rgba(62,34,44,0.11) 0%, rgba(62,34,44,0.03) 7%, transparent 20%)',
        border: '1px solid #EBDDE2',
        boxShadow: isLeft
          ? '-8px 18px 38px -18px rgba(62, 34, 44, 0.22)'
          : '8px 18px 38px -18px rgba(62, 34, 44, 0.22)',
      }}
    >
      <div className="flex h-full flex-col justify-between p-8 sm:p-9">
        <div className="flex-1 min-h-0">{children}</div>
        <div
          className={`pt-2 font-serif italic text-xs text-[#A88D96] ${
            isLeft ? 'text-left' : 'text-right'
          }`}
        >
          {folio}
        </div>
      </div>
    </div>
  );
}
