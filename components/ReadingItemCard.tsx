'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconBook,
  IconArticle,
  IconStarFilled,
  IconStar,
  IconEdit,
  IconTrash,
  IconExternalLink,
  IconSparkles,
} from '@tabler/icons-react';
import { ReadingItem, ReadingItemType } from '@/types';
import { formatReadDate } from '@/utils/date';
import { BookCover } from './BookSpine';
import { BookPedestalModal } from './BookPedestalStage';

interface ReadingItemCardProps {
  item: ReadingItem;
  canEdit?: boolean;
  onTagClick?: (tag: string) => void;
  activeTag?: string;
  onItemUpdated?: (item: ReadingItem) => void;
  onItemDeleted?: (id: string) => void;
}

function formatYearAndPages(year?: number, pages?: number): string {
  const parts: string[] = [];
  if (year) parts.push(year.toString());
  if (pages) parts.push(`${pages} pp`);
  return parts.join(' · ');
}

const inputClass =
  'w-full rounded-xl border border-[#EBDDE2] bg-[#FAF6F7] px-3 py-1.5 text-xs font-sans text-[#2E1F24] focus:border-[#C395A3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E8D5DB]/70 transition-all';

export default function ReadingItemCard({
  item,
  canEdit = false,
  onTagClick,
  activeTag,
  onItemUpdated,
  onItemDeleted,
}: ReadingItemCardProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isInspectingPedestal, setIsInspectingPedestal] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editForm, setEditForm] = useState({
    type: item.type,
    title: item.title,
    author: item.author || '',
    publication: item.publication || '',
    year: item.year ? String(item.year) : '',
    pages: item.pages ? String(item.pages) : '',
    genre: item.genre || '',
    tags: item.tags ? item.tags.join(', ') : '',
    description: item.description || '',
    url: item.url || '',
    readDate: item.readDate ? item.readDate.split('T')[0] : new Date().toISOString().split('T')[0],
    rating: item.rating ? String(item.rating) : '',
  });

  const yearAndPages = formatYearAndPages(item.year, item.pages);
  const isBook = item.type === 'book';

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      const payload: Omit<ReadingItem, 'id'> = {
        type: editForm.type,
        title: editForm.title.trim(),
        author: editForm.author.trim() || undefined,
        publication: editForm.publication.trim() || undefined,
        year: editForm.year ? parseInt(editForm.year, 10) : undefined,
        pages: editForm.pages ? parseInt(editForm.pages, 10) : undefined,
        genre: editForm.genre.trim() || undefined,
        tags: editForm.tags
          .split(',')
          .map((t) => t.trim())
          .filter((t) => t.length > 0),
        description: editForm.description.trim() || undefined,
        url: editForm.url.trim() || undefined,
        readDate: editForm.readDate,
        rating: editForm.rating ? parseInt(editForm.rating, 10) : undefined,
      };

      if (!payload.title) {
        throw new Error('Title is required');
      }

      const response = await fetch(`/api/reading-items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: payload }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update item');
      }

      const data = await response.json();
      setIsEditing(false);
      if (onItemUpdated && data.item) {
        onItemUpdated(data.item);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/reading-items/${item.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete item');
      }

      setIsConfirmingDelete(false);
      if (onItemDeleted) {
        onItemDeleted(item.id);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete item');
      setIsDeleting(false);
    }
  };

  if (isEditing) {
    return (
      <article className="flex h-full flex-col rounded-[20px] border border-[#C395A3] bg-white p-5 sm:p-6 shadow-lg">
        <form onSubmit={handleSaveEdit} className="flex flex-1 flex-col space-y-3 text-xs font-sans">
          <div className="flex items-center justify-between border-b border-[#F1E6EA] pb-2.5">
            <span className="font-semibold uppercase tracking-[0.14em] text-[11px] text-[#804B5B]">
              Edit Entry
            </span>
            <select
              value={editForm.type}
              onChange={(e) => setEditForm({ ...editForm, type: e.target.value as ReadingItemType })}
              className="rounded-full border border-[#EBDDE2] bg-[#FAF6F7] px-2.5 py-1 text-xs font-medium text-[#2E1F24]"
            >
              <option value="book">Book</option>
              <option value="article">Article</option>
            </select>
          </div>

          {error && (
            <div className="rounded-xl border border-[#DFB9C2] bg-[#FAF0F2] p-2.5 text-xs text-[#804B5B]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block font-medium text-[#4A2934]">Title *</label>
            <input
              type="text"
              required
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block font-medium text-[#4A2934]">Author</label>
              <input
                type="text"
                value={editForm.author}
                onChange={(e) => setEditForm({ ...editForm, author: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#4A2934]">
                {editForm.type === 'book' ? 'Pages' : 'Publication'}
              </label>
              {editForm.type === 'book' ? (
                <input
                  type="number"
                  value={editForm.pages}
                  onChange={(e) => setEditForm({ ...editForm, pages: e.target.value })}
                  className={inputClass}
                />
              ) : (
                <input
                  type="text"
                  value={editForm.publication}
                  onChange={(e) => setEditForm({ ...editForm, publication: e.target.value })}
                  className={inputClass}
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block font-medium text-[#4A2934]">Year</label>
              <input
                type="number"
                value={editForm.year}
                onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#4A2934]">Genre</label>
              <input
                type="text"
                value={editForm.genre}
                onChange={(e) => setEditForm({ ...editForm, genre: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block font-medium text-[#4A2934]">Read Date *</label>
              <input
                type="date"
                required
                value={editForm.readDate}
                onChange={(e) => setEditForm({ ...editForm, readDate: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#4A2934]">Rating</label>
              <div className="flex items-center gap-0.5 pt-1">
                {[1, 2, 3, 4, 5].map((value) => {
                  const currentRating = editForm.rating ? parseInt(editForm.rating, 10) : 0;
                  const isFilled = value <= currentRating;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setEditForm({
                          ...editForm,
                          rating: String(value === currentRating ? '' : value),
                        })
                      }
                      className="p-0.5 transition-transform active:scale-95"
                      aria-label={`Set rating to ${value}`}
                    >
                      {isFilled ? (
                        <IconStarFilled size={17} className="text-[#C4A46E]" />
                      ) : (
                        <IconStar size={17} className="text-[#E5D7DC]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-[#4A2934]">Link / URL</label>
            <input
              type="url"
              value={editForm.url}
              onChange={(e) => setEditForm({ ...editForm, url: e.target.value })}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-[#4A2934]">Tags (comma-separated)</label>
            <input
              type="text"
              value={editForm.tags}
              onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-[#4A2934]">Notes</label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              rows={2}
              className={inputClass}
            />
          </div>

          <div className="mt-auto flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setError(null);
              }}
              className="whimsical-btn-secondary flex-1 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="whimsical-btn-primary flex-1 py-2 text-xs disabled:opacity-50"
            >
              {isSaving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <>
      <article className="whimsical-card group relative flex h-full flex-col p-5 sm:p-6">
        <div className="relative flex flex-1 flex-col">
          {/* Header bar */}
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-sans font-medium text-[#804B5B] bg-[#F4E9EC] border border-[#EBDDE2]">
                {isBook ? (
                  <IconBook size={12} className="text-[#9C6273]" />
                ) : (
                  <IconArticle size={12} className="text-[#9C6273]" />
                )}
                <span>{isBook ? 'Book' : 'Article'}</span>
              </span>
              {item.rating && (
                <div className="flex items-center gap-0.5 text-[#C4A46E]" title={`${item.rating}/5 stars`}>
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <IconStarFilled key={i} size={12} />
                  ))}
                </div>
              )}
            </div>

            {canEdit && !isConfirmingDelete && (
              <div className="flex items-center gap-1 opacity-90 sm:opacity-65 sm:group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  title="Edit item"
                  aria-label={`Edit ${item.title}`}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-sans text-[#6C525B] hover:bg-[#F4E9EC] hover:text-[#2E1F24] border border-[#EBDDE2] transition-colors"
                >
                  <IconEdit size={11} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(true)}
                  title="Delete item"
                  aria-label={`Delete ${item.title}`}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-sans text-[#6C525B] hover:bg-[#FAF0F2] hover:text-[#804B5B] hover:border-[#D7B9C3] border border-[#EBDDE2] transition-colors"
                >
                  <IconTrash size={11} />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>

          {isConfirmingDelete && (
            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl p-2.5 text-xs border border-[#D7B9C3] bg-[#FAF5F6]">
              <span className="font-sans font-medium text-[#4A2934]">Remove this item?</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(false)}
                  disabled={isDeleting}
                  className="rounded-full px-3 py-1 font-sans text-[#6C525B] bg-white border border-[#EBDDE2] hover:bg-[#F4E9EC]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-full bg-[#804B5B] px-3 py-1 font-sans font-medium text-white hover:bg-[#663A48]"
                >
                  {isDeleting ? 'Removing…' : 'Remove'}
                </button>
              </div>
            </div>
          )}

          {error && <p className="mb-2 text-xs text-[#804B5B] font-sans">{error}</p>}

          {/* Content layout */}
          <div className="flex gap-3.5 sm:gap-4">
            {isBook && (
              <button
                type="button"
                onClick={() => setIsInspectingPedestal(true)}
                title="View on illuminated rotating pedestal"
                className="group/cover relative shrink-0 pt-0.5 text-left focus:outline-none cursor-pointer"
              >
                <BookCover book={item} size="sm" />
                <span className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-0.5 whitespace-nowrap rounded-full bg-[#2E1F24]/90 px-2 py-0.5 text-[9px] font-sans font-medium text-[#F3E9D4] opacity-0 group-hover/cover:opacity-100 transition-opacity shadow-sm">
                  <IconSparkles size={9} />
                  <span>3D View</span>
                </span>
              </button>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="font-serif font-medium text-lg sm:text-[19px] leading-snug tracking-[-0.01em] text-[#2E1F24] group-hover:text-[#9C6273] transition-colors">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#9C6273]"
                  >
                    <span>{item.title}</span>
                    <IconExternalLink size={13} className="text-[#B37B8B] shrink-0 opacity-80" />
                  </a>
                ) : isBook ? (
                  <button
                    type="button"
                    onClick={() => setIsInspectingPedestal(true)}
                    className="text-left hover:text-[#9C6273] transition-colors cursor-pointer"
                  >
                    {item.title}
                  </button>
                ) : (
                  item.title
                )}
              </h3>

              {item.author && (
                <p className="mt-1 font-sans text-xs text-[#6C525B]">by {item.author}</p>
              )}

              {item.publication && (
                <p className="mt-0.5 font-sans text-xs text-[#8C7078]">
                  Published in <span className="font-medium text-[#6C525B]">{item.publication}</span>
                </p>
              )}

              {(yearAndPages || item.genre) && (
                <p className="mt-1 text-xs font-sans text-[#987E87] tabular-nums">
                  {yearAndPages}
                  {yearAndPages && item.genre ? ' · ' : ''}
                  {item.genre && <span className="font-medium text-[#804B5B]">{item.genre}</span>}
                </p>
              )}

              {item.description && (
                <p className="mt-3 rounded-xl bg-[#FAF6F7] p-3 text-xs font-sans leading-relaxed text-[#6C525B] border border-[#F1E6EA] line-clamp-3">
                  &ldquo;{item.description}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Card footer */}
          <div className="mt-auto pt-4 mt-4 border-t border-[#F1E6EA]">
            <div className="flex items-center justify-between text-xs font-sans text-[#987E87]">
              <span>
                Finished{' '}
                <span className="font-medium text-[#4A2934]">{formatReadDate(item.readDate)}</span>
              </span>
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans font-medium text-[#804B5B] hover:text-[#2E1F24] hover:underline underline-offset-4"
                >
                  Source ↗
                </a>
              ) : isBook ? (
                <button
                  type="button"
                  onClick={() => setIsInspectingPedestal(true)}
                  className="inline-flex items-center gap-1 font-sans font-medium text-[#9C6273] hover:text-[#2E1F24] transition-colors cursor-pointer"
                >
                  <IconSparkles size={12} className="text-[#C4A46E]" />
                  <span>Inspect</span>
                </button>
              ) : null}
            </div>
            {item.tags && item.tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => {
                  const isSelected = activeTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onTagClick && onTagClick(tag)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-sans font-medium transition-colors ${
                        isSelected
                          ? 'text-white shadow-2xs'
                          : 'bg-[#FAF6F7] text-[#6C525B] border border-[#EBDDE2] hover:border-[#D7B9C3] hover:text-[#2E1F24]'
                      }`}
                      style={isSelected ? { background: 'var(--gradient-primary)' } : undefined}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </article>

      {isBook && isInspectingPedestal && (
        <BookPedestalModal
          book={{
            id: item.id,
            title: item.title,
            author: item.author,
            year: item.year,
            pages: item.pages,
            genre: item.genre,
            rating: item.rating,
            description: item.description,
          }}
          onClose={() => setIsInspectingPedestal(false)}
        />
      )}
    </>
  );
}
