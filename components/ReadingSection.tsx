'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  IconSearch,
  IconBooks,
  IconArticle,
  IconPlus,
} from '@tabler/icons-react';
import { ReadingItem } from '@/types';
import ReadingItemCard from './ReadingItemCard';
import { formatItemCount } from '@/utils/statistics';

interface ReadingSectionProps {
  title: string;
  items: ReadingItem[];
  singularLabel: string;
  pluralLabel: string;
  canEdit?: boolean;
}

type SortOption = 'date-desc' | 'date-asc' | 'rating-desc' | 'title-asc' | 'pages-desc';

const controlClass =
  'w-full bg-[#FAF6F7] px-3.5 py-2 text-xs font-sans text-[#2E1F24] rounded-full border border-[#EBDDE2] focus:border-[#C395A3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E8D5DB]/70 transition-all';

export default function ReadingSection({
  title,
  items: initialItems,
  singularLabel,
  pluralLabel,
  canEdit = false,
}: ReadingSectionProps) {
  const [items, setItems] = useState<ReadingItem[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedRating, setSelectedRating] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.genre) set.add(item.genre);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const tags = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.tags) {
        for (const tag of item.tags) {
          set.add(tag);
        }
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const hasBooks = useMemo(() => items.some((i) => i.type === 'book'), [items]);

  const filteredAndSortedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (selectedGenre && item.genre !== selectedGenre) return false;
      if (selectedTag && (!item.tags || !item.tags.includes(selectedTag))) return false;
      if (selectedRating && (item.rating || 0) < parseInt(selectedRating, 10)) return false;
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
  }, [items, searchQuery, selectedGenre, selectedTag, selectedRating, sortBy]);

  const hasActiveFilters = Boolean(searchQuery || selectedGenre || selectedTag || selectedRating);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedGenre('');
    setSelectedTag('');
    setSelectedRating('');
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

  return (
    <section className="mb-14">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-medium font-serif tracking-[-0.015em] text-[#2E1F24] flex items-center gap-2.5">
            <span>{title}</span>
            <span className="text-xs font-sans font-medium px-2.5 py-0.5 rounded-full bg-[#F4E9EC] text-[#804B5B] border border-[#EBDDE2] tabular-nums">
              {filteredAndSortedItems.length}
            </span>
          </h2>
          <p className="text-xs font-sans text-[#8C7078] mt-1 tabular-nums">
            {hasActiveFilters
              ? `Showing ${filteredAndSortedItems.length} of ${formatItemCount(items.length, singularLabel, pluralLabel)}`
              : formatItemCount(items.length, singularLabel, pluralLabel)}
          </p>
        </div>

        {canEdit && (
          <Link
            href="/add"
            className="whimsical-btn-primary text-xs py-2 px-4 self-start sm:self-auto"
          >
            <IconPlus size={14} />
            <span>Add {singularLabel.charAt(0).toUpperCase() + singularLabel.slice(1)}</span>
          </Link>
        )}
      </div>

      {items.length > 0 && (
        <div className="whimsical-card mb-8 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-2.5 sm:gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="sm:col-span-2 relative flex items-center">
              <IconSearch size={15} className="absolute left-3.5 text-[#B37B8B] pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${pluralLabel} by title, author, tag…`}
                aria-label={`Search ${pluralLabel}`}
                className="w-full bg-[#FAF6F7] pl-9 pr-3.5 py-2 text-xs font-sans text-[#2E1F24] placeholder:text-[#A88D96] rounded-full border border-[#EBDDE2] focus:border-[#C395A3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E8D5DB]/70 transition-all"
              />
            </div>

            {genres.length > 0 && (
              <div>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  aria-label="Filter by genre"
                  className={controlClass}
                >
                  <option value="">All Genres ({items.length})</option>
                  {genres.map((genre) => {
                    const count = items.filter((i) => i.genre === genre).length;
                    return (
                      <option key={genre} value={genre}>
                        {genre} ({count})
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {tags.length > 0 && (
              <div>
                <select
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  aria-label="Filter by tag"
                  className={controlClass}
                >
                  <option value="">All Tags</option>
                  {tags.map((tag) => (
                    <option key={tag} value={tag}>
                      #{tag}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort items"
                className={controlClass}
              >
                <option value="date-desc">Newest Read</option>
                <option value="date-asc">Oldest Read</option>
                <option value="rating-desc">Highest Rated</option>
                <option value="title-asc">Title (A–Z)</option>
                {hasBooks && <option value="pages-desc">Most Pages</option>}
              </select>
            </div>
          </div>

          {genres.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3.5 border-t border-[#F1E6EA]">
              <span className="text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-[#987E87] mr-1">
                Categories
              </span>
              <button
                type="button"
                onClick={() => setSelectedGenre('')}
                className={`rounded-full px-3 py-1 text-xs font-sans font-medium transition-all ${
                  !selectedGenre
                    ? 'text-white shadow-2xs'
                    : 'bg-[#FAF6F7] text-[#6C525B] border border-[#EBDDE2] hover:border-[#D7B9C3] hover:text-[#2E1F24]'
                }`}
                style={!selectedGenre ? { background: 'var(--gradient-primary)' } : undefined}
              >
                All ({items.length})
              </button>
              {genres.map((genre) => {
                const count = items.filter((i) => i.genre === genre).length;
                const isSelected = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(isSelected ? '' : genre)}
                    className={`rounded-full px-3 py-1 text-xs font-sans font-medium transition-all ${
                      isSelected
                        ? 'text-white shadow-2xs'
                        : 'bg-[#FAF6F7] text-[#6C525B] border border-[#EBDDE2] hover:border-[#D7B9C3] hover:text-[#2E1F24]'
                    }`}
                    style={isSelected ? { background: 'var(--gradient-primary)' } : undefined}
                  >
                    {genre} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {hasActiveFilters && (
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F1E6EA] text-xs font-sans">
              <div className="flex flex-wrap items-center gap-1.5 text-[#8C7078]">
                <span>Active filters:</span>
                {selectedGenre && (
                  <span className="rounded-full bg-[#F4E9EC] px-2.5 py-0.5 text-[11px] font-medium text-[#804B5B]">
                    {selectedGenre}
                  </span>
                )}
                {selectedTag && (
                  <span className="rounded-full bg-[#F4E9EC] px-2.5 py-0.5 text-[11px] font-medium text-[#804B5B]">
                    #{selectedTag}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="font-medium text-[#804B5B] hover:text-[#2E1F24] underline underline-offset-4"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[#EBDDE2] bg-white/90 p-12 text-center">
          <div className="mb-3 flex items-center justify-center h-12 w-12 rounded-2xl bg-[#F4E9EC] text-[#9C6273] border border-[#EBDDE2]">
            {singularLabel === 'book' ? <IconBooks size={24} strokeWidth={1.6} /> : <IconArticle size={24} strokeWidth={1.6} />}
          </div>
          <h3 className="mb-1 text-xl font-medium font-serif text-[#2E1F24]">
            No {pluralLabel} tracked yet
          </h3>
          <p className="mb-5 max-w-sm text-xs font-sans text-[#8C7078]">
            {canEdit
              ? `Start building your collection by logging the first ${singularLabel} you've read.`
              : `No ${pluralLabel} logged on this shelf yet.`}
          </p>
          {canEdit && (
            <Link href="/add" className="whimsical-btn-primary text-xs py-2.5 px-5">
              <IconPlus size={14} />
              <span>Add Your First {singularLabel.charAt(0).toUpperCase() + singularLabel.slice(1)}</span>
            </Link>
          )}
        </div>
      ) : filteredAndSortedItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[20px] border border-[#EBDDE2] bg-white/90 p-10 text-center">
          <p className="mb-1 text-lg font-medium font-serif text-[#2E1F24]">
            No matching {pluralLabel} found
          </p>
          <p className="mb-4 text-xs font-sans text-[#8C7078]">
            Try adjusting your search keywords or clearing active filters.
          </p>
          <button type="button" onClick={clearFilters} className="whimsical-btn-secondary text-xs py-2 px-4">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredAndSortedItems.map((item) => (
            <ReadingItemCard
              key={item.id}
              item={item}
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
