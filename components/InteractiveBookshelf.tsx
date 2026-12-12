'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  IconSearch,
  IconX,
  IconCheck,
  IconCopy,
  IconStar,
  IconStarFilled,
  IconPin,
} from '@tabler/icons-react';
import {
  PHYSICAL_SHELF_BOOKS,
  SHELF_SECTIONS,
  PhysicalBook,
  ShelfSectionId,
} from '@/lib/shelf-data';
import BookSpine, { FrontFacingShelfBook } from '@/components/BookSpine';

interface InteractiveBookshelfProps {
  onSelectBook?: (book: PhysicalBook) => void;
  className?: string;
  initialSection?: ShelfSectionId;
  heroSlot?: React.ReactNode;
}

interface ShelfHotspot {
  id: ShelfSectionId;
  x: number;
  y: number;
  width: number;
  height: number;
  roman: string;
}

const SHELF_HOTSPOTS: ShelfHotspot[] = [
  { id: 'r2c1', x: 13.7, y: 3.1, width: 33.0, height: 24.7, roman: 'I' },
  { id: 'r1c1', x: 47.8, y: 3.1, width: 33.0, height: 24.7, roman: 'II' },
  { id: 'r2c2', x: 13.7, y: 29.2, width: 33.0, height: 24.4, roman: 'III' },
  { id: 'r1c2', x: 47.8, y: 29.2, width: 33.0, height: 24.4, roman: 'IV' },
  { id: 'r2c3', x: 13.7, y: 54.4, width: 33.8, height: 20.8, roman: 'V' },
  { id: 'r1c3', x: 47.8, y: 54.4, width: 33.0, height: 20.8, roman: 'VI' },
  { id: 'r2c4', x: 13.7, y: 76.4, width: 33.0, height: 19.4, roman: 'VII' },
  { id: 'r1c4', x: 47.8, y: 76.4, width: 33.0, height: 19.4, roman: 'VIII' },
];

const HOTSPOT_BY_ID = Object.fromEntries(SHELF_HOTSPOTS.map((h) => [h.id, h])) as Record<
  ShelfSectionId,
  ShelfHotspot
>;

export default function InteractiveBookshelf({
  onSelectBook,
  className = '',
  initialSection = 'r2c1',
  heroSlot,
}: InteractiveBookshelfProps) {
  const [activeSection, setActiveSection] = useState<ShelfSectionId>(initialSection);
  const [pinnedSection, setPinnedSection] = useState<ShelfSectionId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string>(
    () => PHYSICAL_SHELF_BOOKS.find((b) => b.section === initialSection)?.id || PHYSICAL_SHELF_BOOKS[0].id
  );
  const [copiedTitle, setCopiedTitle] = useState(false);
  const [photoTilt, setPhotoTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  const selectedBookElRef = useRef<HTMLDivElement | null>(null);

  const booksBySection = useMemo(() => {
    const map = {} as Record<ShelfSectionId, PhysicalBook[]>;
    for (const h of SHELF_HOTSPOTS) {
      map[h.id] = PHYSICAL_SHELF_BOOKS.filter((b) => b.section === h.id);
    }
    return map;
  }, []);

  const currentBooks = useMemo(
    () => booksBySection[activeSection] || [],
    [booksBySection, activeSection]
  );
  const currentSectionInfo = SHELF_SECTIONS[activeSection];
  const currentRoman = HOTSPOT_BY_ID[activeSection]?.roman || 'I';

  const selectedBook = useMemo(
    () => currentBooks.find((b) => b.id === selectedBookId) || currentBooks[0] || null,
    [currentBooks, selectedBookId]
  );

  // Switch active book cleanly when active section changes
  const switchToSection = (sectionId: ShelfSectionId) => {
    setActiveSection(sectionId);
    const booksInSection = booksBySection[sectionId] || [];
    if (booksInSection.length > 0 && !booksInSection.some((b) => b.id === selectedBookId)) {
      const midIndex = Math.min(2, booksInSection.length - 1);
      setSelectedBookId(booksInSection[midIndex].id);
    }
  };

  useEffect(() => {
    if (!searchQuery.trim()) return;
    const q = searchQuery.toLowerCase().trim();
    const matched = PHYSICAL_SHELF_BOOKS.find(
      (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );
    if (matched) {
      setActiveSection(matched.section);
      setPinnedSection(matched.section);
      setSelectedBookId(matched.id);
    }
  }, [searchQuery]);

  // Smoothly center the front-facing selected book on the shelf when changed
  useEffect(() => {
    if (selectedBookElRef.current) {
      selectedBookElRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedBook?.id, activeSection]);

  const handleSquareHover = (sectionId: ShelfSectionId) => {
    if (!pinnedSection) {
      switchToSection(sectionId);
    }
  };

  const handleSquareClick = (sectionId: ShelfSectionId) => {
    if (pinnedSection === sectionId) {
      setPinnedSection(null);
    } else {
      setPinnedSection(sectionId);
      switchToSection(sectionId);
    }
  };

  const handleBookClick = (book: PhysicalBook) => {
    setSelectedBookId(book.id);
    if (onSelectBook) onSelectBook(book);
  };

  const handleCopyTitle = (title: string) => {
    navigator.clipboard.writeText(title);
    setCopiedTitle(true);
    setTimeout(() => setCopiedTitle(false), 1800);
  };

  const handlePhotoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setPhotoTilt({
      rx: (0.5 - py) * 7.5,
      ry: (px - 0.5) * 8.5,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePhotoMouseLeave = () => {
    setPhotoTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  return (
    <div
      className={`grid grid-cols-1 lg:grid-cols-[auto_minmax(0,1fr)] gap-10 lg:gap-14 xl:gap-20 items-center lg:min-h-[calc(100vh-7.5rem)] ${className}`}
    >
      {/* Column 1: Image First — Motion tilt + Hover/Click any square to populate the shelf on the right */}
      <div className="flex flex-col items-center lg:items-start" style={{ perspective: '1200px' }}>
        <div
          onMouseMove={handlePhotoMouseMove}
          onMouseLeave={handlePhotoMouseLeave}
          className="relative w-[min(88vw,calc(56vh*0.75),360px)] lg:w-[min(40vw,calc((100vh-7.5rem)*0.75),610px)] aspect-[3/4] rounded-2xl overflow-hidden select-none bg-[#F4E9EC] will-change-transform"
          style={{
            transform: `rotateX(${photoTilt.rx.toFixed(2)}deg) rotateY(${photoTilt.ry.toFixed(2)}deg) scale(${photoTilt.active ? 1.01 : 1})`,
            transition: photoTilt.active
              ? 'transform 110ms ease-out, box-shadow 260ms ease'
              : 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms ease',
            boxShadow: photoTilt.active
              ? `${(-photoTilt.ry * 2.2).toFixed(1)}px ${(24 + photoTilt.rx * 2).toFixed(1)}px 64px -18px rgba(62, 34, 44, 0.32)`
              : '0 24px 60px -20px rgba(62, 34, 44, 0.24)',
          }}
        >
          <Image
            src="/bookshelf_web.jpg"
            alt="Personal physical bookcase"
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 88vw, 42vw"
          />

          <div className="pointer-events-none absolute inset-0 bg-[#B37B8B]/[0.03] mix-blend-multiply" />

          {/* Soft dynamic champagne light sheen following cursor tilt */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: photoTilt.active ? 1 : 0,
              background: `radial-gradient(circle 340px at ${photoTilt.gx}% ${photoTilt.gy}%, rgba(255, 248, 232, 0.2), transparent 68%)`,
            }}
          />

          {SHELF_HOTSPOTS.map((spot) => {
            const isActive = activeSection === spot.id;
            const isPinned = pinnedSection === spot.id;
            const count = booksBySection[spot.id]?.length || 0;
            return (
              <button
                key={spot.id}
                type="button"
                onMouseEnter={() => handleSquareHover(spot.id)}
                onFocus={() => handleSquareHover(spot.id)}
                onClick={() => handleSquareClick(spot.id)}
                aria-label={`Shelf ${spot.roman}: ${SHELF_SECTIONS[spot.id]?.title} (${count} books)`}
                className={`group absolute cursor-pointer rounded-md transition-all duration-300 focus:outline-none ${
                  isActive
                    ? 'bg-[#FDF6F8]/15 ring-2 ring-[#FFFDF9]/90 shadow-[inset_0_0_24px_rgba(255,248,238,0.28)]'
                    : 'hover:bg-[#FDF6F8]/10 hover:ring-1 hover:ring-white/60'
                }`}
                style={{
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  width: `${spot.width}%`,
                  height: `${spot.height}%`,
                }}
              >
                <span
                  className={`pointer-events-none absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-sans font-medium tracking-wider backdrop-blur-xs transition-all duration-300 ${
                    isActive
                      ? 'bg-white/92 text-[#4A2934] shadow-xs'
                      : 'bg-white/60 text-[#6C525B]/90 opacity-65 group-hover:opacity-100'
                  }`}
                >
                  <span>{spot.roman}</span>
                  {isPinned && <IconPin size={10} className="text-[#9C6273]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Column 2: Open, Frameless Shelf — Selected book front-facing on lit pedestal, others as ends */}
      <div className="flex flex-col min-w-0 w-full justify-between space-y-8 lg:space-y-10">
        {/* Top editorial title, stats & subtle underline search */}
        <div className="space-y-5">
          {heroSlot}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif italic text-[26px] sm:text-[32px] font-normal text-[#2E1F24] leading-tight">
                you guys look at all the books i got
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-sans text-[#8C7078]">
                <span className="font-medium text-[#804B5B]">
                  {currentRoman} · {currentSectionInfo?.title}
                </span>
                <span className="text-[#D7B9C3]">·</span>
                <span className="tabular-nums">{currentBooks.length} books</span>
                {pinnedSection && (
                  <>
                    <span className="text-[#D7B9C3]">·</span>
                    <button
                      type="button"
                      onClick={() => setPinnedSection(null)}
                      className="inline-flex items-center gap-1 text-[#9C6273] hover:text-[#2E1F24] underline underline-offset-4 cursor-pointer"
                    >
                      <span>Unpin shelf</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="relative flex items-center w-full sm:w-52">
              <IconSearch size={14} className="absolute left-0 text-[#B37B8B] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find a book…"
                className="w-full border-b border-[#E5D4DA] bg-transparent pl-6 pr-5 py-1.5 text-xs font-sans text-[#2E1F24] placeholder:text-[#A88D96] focus:border-[#9C6273] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-0 text-[#987E87] hover:text-[#2E1F24]"
                  aria-label="Clear search"
                >
                  <IconX size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* The Floating Shelf — No outer container or box, just the books resting on a single shelf plank */}
        <div className="relative w-full">
          <div
            className="overflow-x-auto smooth-scroll-x no-scrollbar pt-16 pb-0 px-6"
            style={{
              maskImage:
                'linear-gradient(90deg, transparent 0%, black 3%, black 97%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0%, black 3%, black 97%, transparent 100%)',
            }}
          >
            <div className="flex min-w-max items-end justify-center gap-2 mx-auto">
              {currentBooks.map((book) => {
                const isSelected = selectedBook?.id === book.id;
                if (isSelected) {
                  return (
                    <div key={book.id} ref={selectedBookElRef}>
                      <FrontFacingShelfBook book={book} shelfRoman={currentRoman} />
                    </div>
                  );
                }
                return (
                  <BookSpine
                    key={book.id}
                    book={book}
                    selected={false}
                    onClick={() => handleBookClick(book)}
                  />
                );
              })}
            </div>
          </div>

          {/* Single clean shelf plank */}
          <div className="shelf-plank w-full" />
        </div>

        {/* Frameless Details for the Front-Facing Selected Book */}
        {selectedBook && (
          <div
            key={selectedBook.id}
            className="animate-fadeIn flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between pt-2"
          >
            <div className="min-w-0 max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-serif text-[26px] sm:text-[32px] font-medium text-[#2E1F24] leading-[1.15]">
                  {selectedBook.title}
                </h3>
                <span className="font-sans text-sm text-[#6C525B]">
                  by <span className="font-medium text-[#4A2934]">{selectedBook.author}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-sans text-[#8C7078] tabular-nums">
                <span>{selectedBook.genre}</span>
                <span className="text-[#D7B9C3]">·</span>
                <span>
                  {selectedBook.year > 0 ? selectedBook.year : `${Math.abs(selectedBook.year)} BC`}
                </span>
                <span className="text-[#D7B9C3]">·</span>
                <span>{selectedBook.pages} pages</span>
                <span className="text-[#D7B9C3]">·</span>
                <span
                  className="inline-flex items-center gap-0.5 text-[#C4A46E]"
                  aria-label={`${selectedBook.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) =>
                    i < selectedBook.rating ? (
                      <IconStarFilled key={i} size={12} />
                    ) : (
                      <IconStar key={i} size={12} className="text-[#E5D7DC]" />
                    )
                  )}
                </span>
              </div>

              <p className="font-sans text-[14px] leading-[1.7] text-[#5C444D] pt-1">
                {selectedBook.description}
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleCopyTitle(selectedBook.title)}
                className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[#804B5B] hover:text-[#2E1F24] transition-colors cursor-pointer"
              >
                {copiedTitle ? (
                  <IconCheck size={13} className="text-[#6F8F7D]" />
                ) : (
                  <IconCopy size={13} />
                )}
                <span>{copiedTitle ? 'Copied' : 'Copy title'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
