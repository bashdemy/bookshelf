'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  IconSearch,
  IconZoomIn,
  IconZoomOut,
  IconX,
  IconStarFilled,
  IconBooks,
  IconSparkles,
  IconCards,
} from '@tabler/icons-react';
import {
  PHYSICAL_SHELF_BOOKS,
  SHELF_CUBBIES,
  PhysicalBook,
  ShelfCubbyInfo,
} from '@/lib/shelf-data';
import BookSpine, { getBookSpineColor } from '@/components/BookSpine';
import BookPedestalStage, { BookPedestalModal } from '@/components/BookPedestalStage';

interface InteractiveBookshelfProps {
  onSelectBook?: (book: PhysicalBook) => void;
  className?: string;
  initialCubby?: string;
}

interface CubbyHotspot {
  id: 'r1c1' | 'r1c2' | 'r1c3' | 'r1c4' | 'r2c1' | 'r2c2' | 'r2c3' | 'r2c4';
  x: number;
  y: number;
  width: number;
  height: number;
  zoomOrigin: string;
  roman: string;
}

const CUBBY_HOTSPOTS: Record<string, CubbyHotspot> = {
  r2c1: { id: 'r2c1', x: 13.7, y: 3.1, width: 33.0, height: 24.7, zoomOrigin: '30% 15%', roman: 'I' },
  r1c1: { id: 'r1c1', x: 47.8, y: 3.1, width: 33.0, height: 24.7, zoomOrigin: '65% 15%', roman: 'II' },
  r2c2: { id: 'r2c2', x: 13.7, y: 29.2, width: 33.0, height: 24.4, zoomOrigin: '30% 41%', roman: 'III' },
  r1c2: { id: 'r1c2', x: 47.8, y: 29.2, width: 33.0, height: 24.4, zoomOrigin: '65% 41%', roman: 'IV' },
  r2c3: { id: 'r2c3', x: 13.7, y: 54.4, width: 33.8, height: 20.8, zoomOrigin: '30% 65%', roman: 'V' },
  r1c3: { id: 'r1c3', x: 47.8, y: 54.4, width: 33.0, height: 20.8, zoomOrigin: '65% 65%', roman: 'VI' },
  r2c4: { id: 'r2c4', x: 13.7, y: 76.4, width: 33.0, height: 19.4, zoomOrigin: '30% 86%', roman: 'VII' },
  r1c4: { id: 'r1c4', x: 47.8, y: 76.4, width: 33.0, height: 19.4, zoomOrigin: '65% 86%', roman: 'VIII' },
};

export default function InteractiveBookshelf({
  onSelectBook,
  className = '',
  initialCubby = 'all',
}: InteractiveBookshelfProps) {
  const [activeCubby, setActiveCubby] = useState<string>(initialCubby);
  const [zoomedCubby, setZoomedCubby] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBook, setSelectedBook] = useState<PhysicalBook | null>(null);
  const [drawerMode, setDrawerMode] = useState<'shelf' | 'cards'>('shelf');
  const [mobileView, setMobileView] = useState<'shelves' | 'photo'>('shelves');
  const pedestalAnchorRef = useRef<HTMLDivElement | null>(null);

  const cubbiesList: ShelfCubbyInfo[] = useMemo(
    () => [
      SHELF_CUBBIES.r2c1,
      SHELF_CUBBIES.r1c1,
      SHELF_CUBBIES.r2c2,
      SHELF_CUBBIES.r1c2,
      SHELF_CUBBIES.r2c3,
      SHELF_CUBBIES.r1c3,
      SHELF_CUBBIES.r2c4,
      SHELF_CUBBIES.r1c4,
    ],
    []
  );

  const booksByCubby = useMemo(() => {
    const map: Record<string, PhysicalBook[]> = {};
    for (const c of cubbiesList) {
      map[c.id] = PHYSICAL_SHELF_BOOKS.filter((b) => b.cubby === c.id);
    }
    return map;
  }, [cubbiesList]);

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    for (const b of PHYSICAL_SHELF_BOOKS) {
      if (b.genre) set.add(b.genre);
    }
    return Array.from(set).sort();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) return;
    const q = searchQuery.toLowerCase().trim();
    const matched = PHYSICAL_SHELF_BOOKS.find(
      (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );
    if (matched) {
      setActiveCubby(matched.cubby);
      setSelectedBook(matched);
    }
  }, [searchQuery]);

  const currentCubby = zoomedCubby || (activeCubby !== 'all' ? activeCubby : null);

  const activeBooks = useMemo(() => {
    let list = PHYSICAL_SHELF_BOOKS;
    if (currentCubby && currentCubby !== 'all') {
      list = booksByCubby[currentCubby] || [];
    }
    if (selectedGenre !== 'all') {
      list = list.filter((b) => b.genre === selectedGenre);
    }
    return list;
  }, [currentCubby, booksByCubby, selectedGenre]);

  const shelfRows = useMemo(
    () =>
      cubbiesList
        .filter((c) => !currentCubby || c.id === currentCubby)
        .map((c) => ({ cubby: c, books: activeBooks.filter((b) => b.cubby === c.id) }))
        .filter((r) => r.books.length > 0),
    [cubbiesList, currentCubby, activeBooks]
  );

  const handleBookClick = (book: PhysicalBook) => {
    const isDeselecting = selectedBook?.id === book.id;
    setSelectedBook(isDeselecting ? null : book);
    if (onSelectBook) onSelectBook(book);

    if (!isDeselecting && typeof window !== 'undefined' && window.innerWidth >= 1024) {
      requestAnimationFrame(() => {
        const el = pedestalAnchorRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < 84 || rect.top > window.innerHeight * 0.55) {
          const lenis = (
            window as Window & {
              __lenis?: { scrollTo: (target: HTMLElement, opts?: { offset?: number; duration?: number }) => void };
            }
          ).__lenis;
          if (lenis) {
            lenis.scrollTo(el, { offset: -96, duration: 1.0 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    }
  };

  const handleCubbyClick = (cubbyKey: string) => {
    if (zoomedCubby === cubbyKey) {
      setZoomedCubby(null);
      setActiveCubby('all');
    } else {
      setZoomedCubby(cubbyKey);
      setActiveCubby(cubbyKey);
    }
  };

  const showAll = () => {
    setZoomedCubby(null);
    setActiveCubby('all');
  };

  return (
    <div
      className={`relative rounded-[28px] overflow-hidden bg-white/95 border border-[#EBDDE2] shadow-[0_18px_48px_-16px_rgba(62,34,44,0.09)] ${className}`}
    >
      {/* Header & Search */}
      <div className="relative flex flex-col gap-4 px-5 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-6 md:flex-row md:items-end md:justify-between border-b border-[#F1E6EA]">
        <div>
          <div className="pastel-pill mb-2.5">
            <IconSparkles size={12} className="text-[#C4A46E]" />
            <span>Physical Archive · {PHYSICAL_SHELF_BOOKS.length} Volumes</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-[-0.015em] text-[#2E1F24]">
            The Living Shelf
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {zoomedCubby && (
            <button
              type="button"
              onClick={showAll}
              className="whimsical-btn-secondary text-xs py-2 px-3.5"
            >
              <IconZoomOut size={14} />
              <span>Full View</span>
            </button>
          )}
          <div className="relative flex items-center w-full sm:w-auto">
            <IconSearch size={14} className="absolute left-3.5 text-[#B37B8B] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or author…"
              className="w-full sm:w-64 rounded-full border border-[#EBDDE2] bg-[#FAF6F7] pl-9 pr-8 py-2 text-xs font-sans text-[#2E1F24] placeholder:text-[#A88D96] focus:border-[#C395A3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E8D5DB]/70 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-[#987E87] hover:text-[#2E1F24]"
                aria-label="Clear search"
              >
                <IconX size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile View Switcher */}
      <div className="flex lg:hidden items-center justify-center p-2.5 bg-[#FAF6F7] border-b border-[#F1E6EA]">
        <div className="flex rounded-full bg-white p-1 border border-[#EBDDE2] shadow-2xs">
          <button
            type="button"
            onClick={() => setMobileView('shelves')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-sans font-medium transition-all ${
              mobileView === 'shelves'
                ? 'text-white shadow-xs'
                : 'text-[#6C525B] hover:text-[#2E1F24]'
            }`}
            style={mobileView === 'shelves' ? { background: 'var(--gradient-primary)' } : undefined}
          >
            <IconBooks size={14} />
            <span>Spines & Shelves</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('photo')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-sans font-medium transition-all ${
              mobileView === 'photo'
                ? 'text-white shadow-xs'
                : 'text-[#6C525B] hover:text-[#2E1F24]'
            }`}
            style={mobileView === 'photo' ? { background: 'var(--gradient-primary)' } : undefined}
          >
            <IconSparkles size={14} />
            <span>Photo Case</span>
          </button>
        </div>
      </div>

      {/* Cubby Quick-Picker */}
      <div className="flex items-center gap-1.5 overflow-x-auto smooth-scroll-x no-scrollbar px-5 sm:px-8 py-3.5 text-xs bg-[#FAF6F7]/80 border-b border-[#F1E6EA]">
        <button
          type="button"
          onClick={showAll}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans font-medium whitespace-nowrap transition-all ${
            activeCubby === 'all' && !zoomedCubby
              ? 'text-white shadow-xs'
              : 'bg-white text-[#6C525B] border border-[#EBDDE2] hover:border-[#D7B9C3] hover:text-[#2E1F24]'
          }`}
          style={activeCubby === 'all' && !zoomedCubby ? { background: 'var(--gradient-primary)' } : undefined}
        >
          <IconBooks size={13} />
          <span className="tabular-nums">All Cubbies ({PHYSICAL_SHELF_BOOKS.length})</span>
        </button>
        {cubbiesList.map((c) => {
          const isSelected = activeCubby === c.id || zoomedCubby === c.id;
          const roman = CUBBY_HOTSPOTS[c.id]?.roman || 'I';
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCubbyClick(c.id)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-sans whitespace-nowrap transition-all ${
                isSelected
                  ? 'text-white font-medium shadow-xs'
                  : 'bg-white text-[#6C525B] border border-[#EBDDE2] hover:border-[#D7B9C3] hover:text-[#2E1F24] font-medium'
              }`}
              style={isSelected ? { background: 'var(--gradient-primary)' } : undefined}
            >
              <span className={`text-[10px] font-semibold tracking-wider ${isSelected ? 'text-[#F3E9D4]' : 'text-[#B37B8B]'}`}>
                {roman}
              </span>
              <span>{c.title.split(' ')[0].replace(',', '')}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-[#F4E9EC] text-[#804B5B]'
                }`}
              >
                {booksByCubby[c.id]?.length || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Visual Showcase: Photo & Shelf */}
      <div className="grid gap-6 sm:gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,375px)_minmax(0,1fr)]">
        {/* Framed Physical Bookcase Photo */}
        <div className={`lg:sticky lg:top-24 self-start ${mobileView === 'photo' ? 'block' : 'hidden lg:block'}`}>
          <div
            className="relative p-2.5 rounded-[24px] shadow-[0_18px_40px_-14px_rgba(62,34,44,0.16)] border border-[#EBDDE2]"
            style={{
              background: 'linear-gradient(145deg, #F6ECEF 0%, #FFFFFF 52%, #F4ECE0 100%)',
            }}
          >
            <div className="relative w-full aspect-[3/4] rounded-[16px] overflow-hidden select-none bg-[#F4E9EC] shadow-inner">
              <div
                className="absolute inset-0 transition-transform duration-700 ease-out will-change-transform"
                style={{
                  transformOrigin: zoomedCubby ? CUBBY_HOTSPOTS[zoomedCubby]?.zoomOrigin : '50% 50%',
                  transform: zoomedCubby ? 'scale(2.35)' : 'scale(1)',
                }}
              >
                <Image
                  src="/bookshelf_web.jpg"
                  alt="Personal physical bookcase"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 375px"
                />

                <div className="pointer-events-none absolute inset-0 bg-[#B37B8B]/[0.04] mix-blend-multiply" />

                {Object.entries(CUBBY_HOTSPOTS).map(([key, spot]) => {
                  const isActive = zoomedCubby === key || activeCubby === key;
                  return (
                    <div
                      key={key}
                      onClick={() => handleCubbyClick(key)}
                      className={`group absolute cursor-pointer rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-[#B37B8B]/20 ring-2 ring-[#C395A3] ring-offset-1 ring-offset-white/80'
                          : 'hover:bg-[#B37B8B]/15 hover:ring-1 hover:ring-[#E8D5DB]'
                      }`}
                      style={{
                        left: `${spot.x}%`,
                        top: `${spot.y}%`,
                        width: `${spot.width}%`,
                        height: `${spot.height}%`,
                      }}
                    >
                      <span className="pointer-events-none absolute top-1.5 left-1.5 rounded-full px-2 py-0.5 text-[9px] font-sans font-semibold tracking-wider bg-white/92 text-[#663A48] shadow-xs border border-[#EBDDE2]">
                        {spot.roman}
                      </span>
                      <span className="pointer-events-none absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-sans font-medium text-[#4A2934] opacity-0 group-hover:opacity-100 shadow-xs transition-opacity border border-[#EBDDE2]">
                        {zoomedCubby === key ? <IconZoomOut size={10} /> : <IconZoomIn size={10} />}
                        {zoomedCubby === key ? 'Zoom out' : 'Peek in'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3 text-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileView('shelves')}
              className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[#804B5B] hover:text-[#2E1F24]"
            >
              <span>View tactile book spines</span>
              <IconBooks size={13} />
            </button>
          </div>
        </div>

        {/* Right Column: Pedestal Showcase + Tactile Shelves */}
        <div className={`min-w-0 space-y-6 ${mobileView === 'shelves' ? 'block' : 'hidden lg:block'}`}>
          {/* Desktop Illuminated Rotating Pedestal */}
          <div ref={pedestalAnchorRef} className="hidden lg:block">
            {selectedBook && (
              <BookPedestalStage
                key={selectedBook.id}
                book={{
                  ...selectedBook,
                  cubbyRoman: CUBBY_HOTSPOTS[selectedBook.cubby]?.roman,
                }}
                onClose={() => setSelectedBook(null)}
              />
            )}
          </div>

          {/* Shelf View Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#F1E6EA] pb-3.5">
            <div>
              <h4 className="flex items-center gap-2 font-serif text-xl font-medium text-[#2E1F24]">
                <IconSparkles size={15} className="text-[#C4A46E]" />
                <span>{currentCubby ? SHELF_CUBBIES[currentCubby]?.title : 'All Shelves'}</span>
              </h4>
              <p className="mt-0.5 text-xs font-sans text-[#8C7078]">
                {currentCubby
                  ? SHELF_CUBBIES[currentCubby]?.description
                  : 'Select any volume to place it on the illuminated rotating pedestal'}
              </p>
            </div>
            <div className="flex shrink-0 self-start sm:self-auto items-center rounded-full border border-[#EBDDE2] bg-[#FAF6F7] p-0.5 text-xs">
              {(
                [
                  { id: 'shelf', label: 'Spine View', Icon: IconBooks },
                  { id: 'cards', label: 'Index Cards', Icon: IconCards },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDrawerMode(id)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans font-medium transition-all ${
                    drawerMode === id
                      ? 'text-white shadow-xs'
                      : 'text-[#6C525B] hover:text-[#2E1F24]'
                  }`}
                  style={drawerMode === id ? { background: 'var(--gradient-primary)' } : undefined}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Genre Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-sans">
            <span className="mr-1 font-medium text-[#987E87] text-[11px] uppercase tracking-[0.14em]">
              Filter
            </span>
            {['all', ...availableGenres].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGenre(selectedGenre === g ? 'all' : g)}
                className={`rounded-full px-3 py-1 text-[11px] font-sans font-medium transition-all ${
                  selectedGenre === g
                    ? 'bg-[#804B5B] text-white shadow-2xs'
                    : 'bg-[#FAF6F7] text-[#6C525B] border border-[#EBDDE2] hover:border-[#D7B9C3] hover:text-[#2E1F24]'
                }`}
              >
                {g === 'all' ? 'All' : g}
              </button>
            ))}
          </div>

          {shelfRows.length === 0 && (
            <div className="py-12 text-center font-sans text-xs text-[#8C7078]">
              No volumes found matching this filter.
            </div>
          )}

          {drawerMode === 'shelf' ? (
            <div className="space-y-8">
              {shelfRows.map(({ cubby, books }) => (
                <div key={cubby.id} className="group">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleCubbyClick(cubby.id)}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-sans font-medium text-[#4A2934] bg-[#F4E9EC]/90 hover:bg-[#EBDDE2] border border-[#EBDDE2] transition-colors"
                    >
                      <span className="text-[#9C6273] font-semibold tracking-wider text-[10px]">
                        {CUBBY_HOTSPOTS[cubby.id]?.roman}
                      </span>
                      <span className="text-[#C395A3]">·</span>
                      <span>{cubby.title}</span>
                    </button>
                    <span className="font-sans text-xs text-[#987E87] tabular-nums">
                      {books.length} {books.length === 1 ? 'volume' : 'volumes'}
                    </span>
                  </div>

                  {/* Satin Cubby Shelf */}
                  <div className="cubby-back overflow-x-auto smooth-scroll-x no-scrollbar rounded-t-2xl px-4 sm:px-5 pt-8 shadow-inner border-t border-x border-[#EBDDE2]">
                    <div className="flex min-w-max items-end gap-1 pb-1">
                      {books.map((book) => (
                        <BookSpine
                          key={book.id}
                          book={book}
                          selected={selectedBook?.id === book.id}
                          onClick={() => handleBookClick(book)}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="shelf-plank" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              {shelfRows.flatMap(({ books }) => books).map((book, idx) => {
                const isSelected = selectedBook?.id === book.id;
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => handleBookClick(book)}
                    className={`group relative text-left rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 bg-white ${
                      isSelected
                        ? 'border-[#A66B7B] shadow-md ring-2 ring-[#E8D5DB]'
                        : 'border-[#EBDDE2] hover:border-[#D7B9C3] shadow-xs hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-sans font-medium uppercase tracking-[0.14em] text-[#987E87]">
                      <span className="tabular-nums">
                        {CUBBY_HOTSPOTS[book.cubby]?.roman} · #{idx + 1}
                      </span>
                      <span
                        className="h-2.5 w-2.5 rounded-full ring-1 ring-black/5"
                        style={{ backgroundColor: getBookSpineColor(book) }}
                      />
                    </div>
                    <p className="mt-1.5 font-serif text-[17px] font-medium leading-snug text-[#2E1F24] line-clamp-2 group-hover:text-[#9C6273] transition-colors">
                      {book.title}
                    </p>
                    <p className="font-sans text-xs text-[#6C525B] truncate mt-0.5">{book.author}</p>
                    <div className="mt-3 flex items-center justify-between text-[11px] font-sans text-[#987E87] tabular-nums">
                      <span>
                        {book.year > 0 ? book.year : `${Math.abs(book.year)} BC`} · {book.pages} pp
                      </span>
                      <span className="flex text-[#C4A46E]">
                        {Array.from({ length: book.rating }).map((_, i) => (
                          <IconStarFilled key={i} size={11} />
                        ))}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Illuminated Rotating Pedestal Modal */}
      {selectedBook && (
        <div className="lg:hidden">
          <BookPedestalModal
            book={{
              ...selectedBook,
              cubbyRoman: CUBBY_HOTSPOTS[selectedBook.cubby]?.roman,
            }}
            onClose={() => setSelectedBook(null)}
          />
        </div>
      )}
    </div>
  );
}
