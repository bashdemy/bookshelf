'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  IconSearch,
  IconAdjustmentsHorizontal,
  IconX,
  IconPlus,
} from '@tabler/icons-react';
import { ReadingItem } from '@/types';
import ReadingItemCard from './ReadingItemCard';
import { formatItemCount } from '@/utils/statistics';

interface ReadingSectionProps {
  title: string;
  subtitle?: string;
  items: ReadingItem[];
  singularLabel: string;
  pluralLabel: string;
  canEdit?: boolean;
  layout?: 'grid' | 'editorial';
  isPageTitle?: boolean;
}

type SortOption = 'date-desc' | 'date-asc' | 'rating-desc' | 'title-asc' | 'pages-desc';

export default function ReadingSection({
  title,
  subtitle,
  items: initialItems,
  singularLabel,
  pluralLabel,
  canEdit = false,
  layout = 'grid',
  isPageTitle = false,
}: ReadingSectionProps) {
  const [items, setItems] = useState<ReadingItem[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const genreCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      if (item.genre) {
        map.set(item.genre, (map.get(item.genre) || 0) + 1);
      }
    }
    return map;
  }, [items]);

  const genres = useMemo(
    () => Array.from(genreCounts.keys()).sort((a, b) => a.localeCompare(b)),
    [genreCounts]
  );

  const hasBooks = useMemo(() => items.some((i) => i.type === 'book'), [items]);

  const filteredAndSortedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (selectedGenre && item.genre !== selectedGenre) return false;
      if (selectedTag && (!item.tags || !item.tags.includes(selectedTag))) return false;
      if (query) {
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesAuthor = item.author?.toLowerCase().includes(query) || false;
        const matchesPub = item.publication?.toLowerCase().includes(query) || false;
        const matchesDesc = item.description?.toLowerCase().includes(query) || false;
        const matchesGenre = item.genre?.toLowerCase().includes(query) || false;
        const matchesTag = item.tags?.some((t) => t.toLowerCase().includes(query)) || false;
        return matchesTitle || matchesAuthor || matchesPub || matchesDesc || matchesGenre || matchesTag;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return new Date(a.readDate).getTime() - new Date(b.readDate).getTime();
        case 'rating-desc':
          return (b.rating || 0) - (a.rating || 0);
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'pages-desc':
          return (b.pages || 0) - (a.pages || 0);
        case 'date-desc':
        default:
          return new Date(b.readDate).getTime() - new Date(a.readDate).getTime();
      }
    });
  }, [items, searchQuery, selectedGenre, selectedTag, sortBy]);

  const activeFilterCount =
    (selectedGenre ? 1 : 0) + (selectedTag ? 1 : 0) + (sortBy !== 'date-desc' ? 1 : 0);
  const hasActiveFilters = Boolean(searchQuery || selectedGenre || selectedTag);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedGenre('');
    setSelectedTag('');
    setSortBy('date-desc');
  };

  const handleTagClick = (tag: string) => {
    setSelectedTag((prev) => (prev === tag ? '' : tag));
  };

  const handleItemUpdated = (updated: ReadingItem) => {
    setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleItemDeleted = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const HeadingTag = isPageTitle ? 'h1' : 'h2';

  return (
    <section className="mb-14">
      {/* Single Clean Editorial Header & Quiet Inline Controls */}
      <div
        className={`flex flex-col gap-5 md:flex-row md:items-end md:justify-between border-b border-[#EBDDE2] pb-6 ${
          layout === 'editorial' ? 'mb-2' : 'mb-10'
        }`}
      >
        <div>
          <div className="flex items-baseline gap-3.5">
            <HeadingTag
              className={`font-serif font-normal tracking-[-0.015em] text-[#2E1F24] ${
                isPageTitle ? 'italic text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl font-medium'
              }`}
            >
              {title}
            </HeadingTag>
            <span className="text-xs font-sans text-[#987E87] tabular-nums">
              {hasActiveFilters
                ? `${filteredAndSortedItems.length} of ${items.length}`
                : formatItemCount(items.length, singularLabel, pluralLabel)}
            </span>
          </div>
          {subtitle && (
            <p className="mt-2 text-sm font-sans text-[#6C525B] max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-5 sm:gap-6 shrink-0">
          {items.length > 0 && (
            <>
              <div className="relative flex items-center w-full sm:w-52">
                <IconSearch size={14} className="absolute left-0 text-[#B37B8B] pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${pluralLabel}…`}
                  aria-label={`Search ${pluralLabel}`}
                  className="w-full border-b border-[#E5D4DA] bg-transparent pl-5 pr-5 py-1 text-xs font-sans text-[#2E1F24] placeholder:text-[#A88D96] focus:border-[#9C6273] focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-0 text-[#987E87] hover:text-[#2E1F24] cursor-pointer"
                  >
                    <IconX size={13} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                className={`inline-flex items-center gap-1.5 text-xs font-sans transition-colors cursor-pointer ${
                  filtersOpen || activeFilterCount > 0
                    ? 'font-medium text-[#804B5B]'
                    : 'text-[#8C7078] hover:text-[#2E1F24]'
                }`}
              >
                <IconAdjustmentsHorizontal size={14} strokeWidth={1.7} />
                <span>
                  Filter &amp; sort
                  {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
              </button>
            </>
          )}

          {canEdit && (
            <Link
              href="/add"
              className="inline-flex items-center gap-1 text-xs font-sans font-medium text-[#804B5B] hover:text-[#2E1F24] underline underline-offset-4"
            >
              <IconPlus size={13} />
              <span>Add {singularLabel}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Collapsible Frameless Filter & Sort Strip */}
      {items.length > 0 && filtersOpen && (
        <div className="mb-6 flex flex-col gap-4 border-b border-[#F1E6EA] py-5 animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {genres.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-sans">
                <button
                  type="button"
                  onClick={() => setSelectedGenre('')}
                  className={`transition-colors cursor-pointer ${
                    !selectedGenre
                      ? 'font-medium text-[#2E1F24] underline decoration-[#B37B8B] underline-offset-4'
                      : 'text-[#8C7078] hover:text-[#2E1F24]'
                  }`}
                >
                  All
                </button>
                {genres.map((genre) => {
                  const isSelected = selectedGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => setSelectedGenre(isSelected ? '' : genre)}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'font-medium text-[#2E1F24] underline decoration-[#B37B8B] underline-offset-4'
                          : 'text-[#8C7078] hover:text-[#2E1F24]'
                      }`}
                    >
                      {genre}{' '}
                      <span className="text-[11px] text-[#B49BA3] tabular-nums">
                        {genreCounts.get(genre) || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-4 text-xs font-sans shrink-0">
              <label className="flex items-center gap-2 text-[#8C7078]">
                <span>Sort</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort items"
                  className="border-b border-[#E5D4DA] bg-transparent py-0.5 text-xs font-medium text-[#2E1F24] focus:border-[#9C6273] focus:outline-none cursor-pointer"
                >
                  <option value="date-desc">Newest</option>
                  <option value="date-asc">Oldest</option>
                  <option value="rating-desc">Highest rated</option>
                  <option value="title-asc">Title (A–Z)</option>
                  {hasBooks && <option value="pages-desc">Most pages</option>}
                </select>
              </label>

              {(activeFilterCount > 0 || searchQuery) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-medium text-[#9C6273] hover:text-[#2E1F24] underline underline-offset-4 cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {!filtersOpen && (selectedTag || selectedGenre) && (
        <div className="my-5 flex items-center gap-3 text-xs font-sans text-[#8C7078]">
          <span>
            Filtered by{' '}
            <strong className="font-medium text-[#4A2934]">
              {[selectedGenre, selectedTag ? `#${selectedTag}` : ''].filter(Boolean).join(' · ')}
            </strong>
          </span>
          <button
            type="button"
            onClick={clearFilters}
            className="text-[#9C6273] hover:text-[#2E1F24] underline underline-offset-4 cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <h3 className="mb-1 text-xl font-medium font-serif text-[#2E1F24]">
            No {pluralLabel} tracked yet
          </h3>
          <p className="mb-5 text-xs font-sans text-[#8C7078]">
            {canEdit
              ? `Start building your collection by logging the first ${singularLabel} you've read.`
              : `No ${pluralLabel} logged on this shelf yet.`}
          </p>
          {canEdit && (
            <Link
              href="/add"
              className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[#804B5B] underline underline-offset-4 hover:text-[#2E1F24]"
            >
              <IconPlus size={14} />
              <span>Add your first {singularLabel}</span>
            </Link>
          )}
        </div>
      ) : filteredAndSortedItems.length === 0 ? (
        <div className="py-14 text-center">
          <p className="mb-1 text-lg font-medium font-serif text-[#2E1F24]">
            No matching {pluralLabel} found
          </p>
          <p className="mb-4 text-xs font-sans text-[#8C7078]">
            Try adjusting your search or clearing filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-sans font-medium text-[#804B5B] underline underline-offset-4 hover:text-[#2E1F24] cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : layout === 'editorial' ? (
        <div>
          {filteredAndSortedItems.map((item, idx) => (
            <ReadingItemCard
              key={item.id}
              item={item}
              index={idx}
              variant="editorial"
              canEdit={canEdit}
              onTagClick={handleTagClick}
              activeTag={selectedTag}
              onItemUpdated={handleItemUpdated}
              onItemDeleted={handleItemDeleted}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {filteredAndSortedItems.map((item) => (
            <ReadingItemCard
              key={item.id}
              item={item}
              variant="grid"
              canEdit={canEdit}
              onTagClick={handleTagClick}
              activeTag={selectedTag}
              onItemUpdated={handleItemUpdated}
              onItemDeleted={handleItemDeleted}
            />
          ))}
        </div>
      )}
    </section>
  );
}
