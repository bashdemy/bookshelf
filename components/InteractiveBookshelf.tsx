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
  IconCards,
} from '@tabler/icons-react';
import {
  PHYSICAL_SHELF_BOOKS,
  SHELF_SECTIONS,
  PhysicalBook,
  ShelfSectionInfo,
} from '@/lib/shelf-data';
import BookSpine, { getBookSpineColor } from '@/components/BookSpine';
import BookPedestalStage, { BookPedestalModal } from '@/components/BookPedestalStage';

interface InteractiveBookshelfProps {
  onSelectBook?: (book: PhysicalBook) => void;
  className?: string;
  initialSection?: string;
  heroSlot?: React.ReactNode;
}

interface ShelfHotspot {
  id: 'r1c1' | 'r1c2' | 'r1c3' | 'r1c4' | 'r2c1' | 'r2c2' | 'r2c3' | 'r2c4';
  x: number;
  y: number;
  width: number;
  height: number;
  zoomOrigin: string;
  roman: string;
}

const SHELF_HOTSPOTS: Record<string, ShelfHotspot> = {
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
  initialSection = 'all',
  heroSlot,
}: InteractiveBookshelfProps) {
  const [activeSection, setActiveSection] = useState<string>(initialSection);
  const [zoomedSection, setZoomedSection] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBook, setSelectedBook] = useState<PhysicalBook | null>(null);
  const [drawerMode, setDrawerMode] = useState<'shelf' | 'cards'>('shelf');
  const rightScrollRef = useRef<HTMLDivElement | null>(null);

  const sectionsList: ShelfSectionInfo[] = useMemo(
    () => [
      SHELF_SECTIONS.r2c1,
      SHELF_SECTIONS.r1c1,
      SHELF_SECTIONS.r2c2,
      SHELF_SECTIONS.r1c2,
      SHELF_SECTIONS.r2c3,
      SHELF_SECTIONS.r1c3,
      SHELF_SECTIONS.r2c4,
      SHELF_SECTIONS.r1c4,
    ],
    []
  );

  const booksBySection = useMemo(() => {
    const map: Record<string, PhysicalBook[]> = {};
    for (const s of sectionsList) {
      map[s.id] = PHYSICAL_SHELF_BOOKS.filter((b) => b.section === s.id);
    }
    return map;
  }, [sectionsList]);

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
      setActiveSection(matched.section);
      setSelectedBook(matched);
    }
  }, [searchQuery]);

  const currentSection = zoomedSection || (activeSection !== 'all' ? activeSection : null);

  const activeBooks = useMemo(() => {
    let list = PHYSICAL_SHELF_BOOKS;
    if (currentSection && currentSection !== 'all') {
      list = booksBySection[currentSection] || [];
    }
    if (selectedGenre !== 'all') {
      list = list.filter((b) => b.genre === selectedGenre);
    }
    return list;
  }, [currentSection, booksBySection, selectedGenre]);

  const shelfRows = useMemo(
    () =>
      sectionsList
        .filter((s) => !currentSection || s.id === currentSection)
        .map((s) => ({ section: s, books: activeBooks.filter((b) => b.section === s.id) }))
        .filter((r) => r.books.length > 0),
    [sectionsList, currentSection, activeBooks]
  );

  const handleBookClick = (book: PhysicalBook) => {
    const isDeselecting = selectedBook?.id === book.id;
    setSelectedBook(isDeselecting ? null : book);
    if (onSelectBook) onSelectBook(book);

    if (!isDeselecting && rightScrollRef.current && window.innerWidth >= 1024) {
      rightScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSectionClick = (sectionKey: string) => {
    if (zoomedSection === sectionKey) {
      setZoomedSection(null);
      setActiveSection('all');
    } else {
      setZoomedSection(sectionKey);
      setActiveSection(sectionKey);
      setSelectedGenre('all');
      if (rightScrollRef.current && window.innerWidth >= 1024) {
        rightScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const showAll = () => {
    setZoomedSection(null);
    setActiveSection('all');
  };

  return (
    <div
      className={`grid grid-cols-1 lg:grid-cols-[auto_minmax(0,1fr)] gap-6 lg:gap-10 xl:gap-12 items-start lg:h-[calc(100vh-5.75rem)] lg:min-h-[540px] lg:max-h-[860px] ${className}`}
    >
      {/* Column 1: Image First, exact 3:4 aspect ratio sized to fit cleanly on one screen */}
      <div className="flex justify-center lg:justify-start">
        <div className="relative w-[min(88vw,calc(58vh*0.75),360px)] lg:w-[min(42vw,calc((100vh-5.75rem)*0.75),645px)] aspect-[3/4] rounded-2xl overflow-hidden select-none bg-[#F4E9EC] shadow-[0_20px_50px_-16px_rgba(62,34,44,0.22)]">
          <div
            className="absolute inset-0 transition-transform duration-700 ease-out will-change-transform"
            style={{
              transformOrigin: zoomedSection ? SHELF_HOTSPOTS[zoomedSection]?.zoomOrigin : '50% 50%',
              transform: zoomedSection ? 'scale(2.35)' : 'scale(1)',
            }}
          >
            <Image
              src="/bookshelf_web.jpg"
              alt="Personal physical bookcase"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 92vw, 44vw"
            />

            <div className="pointer-events-none absolute inset-0 bg-[#B37B8B]/[0.04] mix-blend-multiply" />

            {Object.entries(SHELF_HOTSPOTS).map(([key, spot]) => {
              const isActive = zoomedSection === key || activeSection === key;
              const sectionInfo = SHELF_SECTIONS[key];
              const count = booksBySection[key]?.length || 0;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSectionClick(key)}
                  aria-label={`View ${sectionInfo?.title || `Shelf ${spot.roman}`} (${count} books)`}
                  className={`group absolute cursor-pointer rounded-lg transition-all duration-200 focus:outline-none ${
                    isActive
                      ? 'bg-[#B37B8B]/20 ring-2 ring-[#E8D5DB] ring-offset-1 ring-offset-white/60'
                      : 'hover:bg-[#B37B8B]/15 hover:ring-1 hover:ring-white/80'
                  }`}
                  style={{
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    width: `${spot.width}%`,
                    height: `${spot.height}%`,
                  }}
                >
                  <span className="pointer-events-none absolute top-1.5 left-1.5 rounded-full px-2 py-0.5 text-[10px] font-sans font-semibold tracking-wider bg-white/92 text-[#4A2934] shadow-xs">
                    {spot.roman}
                  </span>
                  <span className="pointer-events-none absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-sans font-medium text-[#4A2934] opacity-0 group-hover:opacity-100 shadow-xs transition-opacity">
                    {zoomedSection === key ? <IconZoomOut size={11} /> : <IconZoomIn size={11} />}
                    <span>{zoomedSection === key ? 'Full view' : `${count} books`}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {zoomedSection && (
            <button
              type="button"
              onClick={showAll}
              className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-sans font-medium text-[#4A2934] shadow-md transition-colors hover:bg-white cursor-pointer"
            >
              <IconZoomOut size={13} />
              <span>Full View</span>
            </button>
          )}
        </div>
      </div>

      {/* Column 2: Borderless Books & Controls fitted to the same screen */}
      <div className="flex flex-col min-w-0 w-full lg:h-full">
        {heroSlot && <div className="mb-4 sm:mb-5 shrink-0">{heroSlot}</div>}

        {/* Shelf Header, Search & Mode Switch */}
        <div className="shrink-0 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-3.5 border-b border-[#EBDDE2]">
          <div className="min-w-0">
            <h2 className="font-serif italic text-2xl sm:text-3xl font-normal tracking-[-0.01em] text-[#2E1F24]">
              you guys look at all the books i got
            </h2>
            <p className="mt-0.5 text-xs font-sans text-[#8C7078]">
              {currentSection
                ? `${SHELF_SECTIONS[currentSection]?.title} — ${SHELF_SECTIONS[currentSection]?.description}`
                : 'Click any square on the bookcase to view its books, or tap a spine to inspect it'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative flex items-center flex-1 sm:flex-initial">
              <IconSearch size={14} className="absolute left-3 text-[#B37B8B] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or author…"
                className="w-full sm:w-48 rounded-full border border-[#EBDDE2] bg-white/80 pl-8 pr-7 py-1.5 text-xs font-sans text-[#2E1F24] placeholder:text-[#A88D96] focus:border-[#C395A3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E8D5DB]/70 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-[#987E87] hover:text-[#2E1F24]"
                  aria-label="Clear search"
                >
                  <IconX size={12} />
                </button>
              )}
            </div>

            <div className="flex items-center rounded-full border border-[#EBDDE2] bg-white/80 p-0.5 text-xs">
              {(
                [
                  { id: 'shelf', label: 'Spines', Icon: IconBooks },
                  { id: 'cards', label: 'Cards', Icon: IconCards },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDrawerMode(id)}
                  className={`flex items-center gap-1 rounded-full px-3 py-1 font-sans font-medium transition-all ${
                    drawerMode === id
                      ? 'text-white shadow-xs'
                      : 'text-[#6C525B] hover:text-[#2E1F24]'
                  }`}
                  style={drawerMode === id ? { background: 'var(--gradient-primary)' } : undefined}
                >
                  <Icon size={12} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Shelf Square Quick-Picker & Genre Filter */}
        <div className="shrink-0 py-3 space-y-2.5 border-b border-[#F1E6EA]">
          <div className="flex items-center gap-1.5 overflow-x-auto smooth-scroll-x no-scrollbar text-xs">
            <button
              type="button"
              onClick={showAll}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-sans font-medium whitespace-nowrap transition-all ${
                activeSection === 'all' && !zoomedSection
                  ? 'text-white shadow-xs'
                  : 'bg-white/80 text-[#6C525B] border border-[#EBDDE2] hover:border-[#D7B9C3] hover:text-[#2E1F24]'
              }`}
              style={activeSection === 'all' && !zoomedSection ? { background: 'var(--gradient-primary)' } : undefined}
            >
              <span className="tabular-nums">All ({PHYSICAL_SHELF_BOOKS.length})</span>
            </button>
            {sectionsList.map((s) => {
              const isSelected = activeSection === s.id || zoomedSection === s.id;
              const roman = SHELF_HOTSPOTS[s.id]?.roman || 'I';
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSectionClick(s.id)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans whitespace-nowrap transition-all ${
                    isSelected
                      ? 'text-white font-medium shadow-xs'
                      : 'bg-white/80 text-[#6C525B] border border-[#EBDDE2] hover:border-[#D7B9C3] hover:text-[#2E1F24] font-medium'
                  }`}
                  style={isSelected ? { background: 'var(--gradient-primary)' } : undefined}
                >
                  <span className={`text-[10px] font-semibold tracking-wider ${isSelected ? 'text-[#F3E9D4]' : 'text-[#B37B8B]'}`}>
                    {roman}
                  </span>
                  <span>{s.title.split(' ')[0].replace(',', '')}</span>
                  <span
                    className={`text-[10px] px-1.5 rounded-full tabular-nums ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#F4E9EC] text-[#804B5B]'
                    }`}
                  >
                    {booksBySection[s.id]?.length || 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto smooth-scroll-x no-scrollbar text-[11px] font-sans">
            {['all', ...availableGenres].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGenre(selectedGenre === g ? 'all' : g)}
                className={`rounded-full px-2.5 py-0.5 font-medium whitespace-nowrap transition-colors ${
                  selectedGenre === g
                    ? 'bg-[#804B5B] text-white'
                    : 'text-[#8C7078] hover:text-[#2E1F24] hover:bg-[#F4E9EC]/80'
                }`}
              >
                {g === 'all' ? 'All genres' : g}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Books + Pedestal Area (fits cleanly inside the 1-screen column on desktop) */}
        <div
          ref={rightScrollRef}
          data-lenis-prevent={shelfRows.length > 1 ? '' : undefined}
          className="flex-1 min-h-0 lg:overflow-y-auto no-scrollbar pt-4 pb-2 space-y-6"
        >
          {/* Desktop Illuminated Rotating Pedestal */}
          {selectedBook && (
            <div className="hidden lg:block">
              <BookPedestalStage
                key={selectedBook.id}
                book={{
                  ...selectedBook,
                  shelfRoman: SHELF_HOTSPOTS[selectedBook.section]?.roman,
                }}
                onClose={() => setSelectedBook(null)}
              />
            </div>
          )}

          {shelfRows.length === 0 && (
            <div className="py-10 text-center font-sans text-xs text-[#8C7078]">
              No books found matching this filter.
            </div>
          )}

          {drawerMode === 'shelf' ? (
            <div className="space-y-6">
              {shelfRows.map(({ section, books }) => (
                <div key={section.id} className="group">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleSectionClick(section.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[#4A2934] hover:text-[#9C6273] transition-colors cursor-pointer"
                    >
                      <span className="text-[#9C6273] font-semibold tracking-wider text-[11px]">
                        {SHELF_HOTSPOTS[section.id]?.roman}
                      </span>
                      <span className="text-[#D7B9C3]">·</span>
                      <span className="font-serif text-base font-medium">{section.title}</span>
                    </button>
                    <span className="font-sans text-xs text-[#987E87] tabular-nums">
                      {books.length} {books.length === 1 ? 'book' : 'books'}
                    </span>
                  </div>

                  <div className="shelf-back overflow-x-auto smooth-scroll-x no-scrollbar rounded-t-2xl px-4 sm:px-5 pt-7 shadow-inner border-t border-x border-[#EBDDE2]">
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {shelfRows.flatMap(({ books }) => books).map((book, idx) => {
                const isSelected = selectedBook?.id === book.id;
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => handleBookClick(book)}
                    className={`group relative text-left rounded-2xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 bg-white/90 ${
                      isSelected
                        ? 'border-[#A66B7B] shadow-md ring-2 ring-[#E8D5DB]'
                        : 'border-[#EBDDE2] hover:border-[#D7B9C3] shadow-xs hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-sans font-medium uppercase tracking-[0.14em] text-[#987E87]">
                      <span className="tabular-nums">
                        {SHELF_HOTSPOTS[book.section]?.roman} · #{idx + 1}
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
                    <div className="mt-2.5 flex items-center justify-between text-[11px] font-sans text-[#987E87] tabular-nums">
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
              shelfRoman: SHELF_HOTSPOTS[selectedBook.section]?.roman,
            }}
            onClose={() => setSelectedBook(null)}
          />
        </div>
      )}
    </div>
  );
}
