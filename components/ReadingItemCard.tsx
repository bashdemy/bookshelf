'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconStarFilled,
  IconStar,
  IconArrowRight,
} from '@tabler/icons-react';
import { ReadingItem, ReadingItemType } from '@/types';
import { formatReadDate } from '@/utils/date';
import { BookCover } from './BookSpine';
import { BookPedestalModal } from './BookPedestalStage';

interface ReadingItemCardProps {
  item: ReadingItem;
  index?: number;
  variant?: 'grid' | 'editorial';
  canEdit?: boolean;
  onTagClick?: (tag: string) => void;
  activeTag?: string;
  onItemUpdated?: (item: ReadingItem) => void;
  onItemDeleted?: (id: string) => void;
}

const inputClass =
  'w-full border-b border-[#E5D4DA] bg-transparent px-1 py-1.5 text-xs font-sans text-[#2E1F24] focus:border-[#9C6273] focus:outline-none transition-colors';

export default function ReadingItemCard({
  item,
  index,
  variant = 'grid',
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

  const isBook = item.type === 'book';
  const metaParts: string[] = [];
  if (item.year) metaParts.push(String(item.year));
  if (isBook && item.pages) metaParts.push(`${item.pages} pp`);
  const metaLine = metaParts.join(' · ');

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
      <article className="flex h-full flex-col border-y border-[#C395A3] bg-white/75 p-6">
        <form onSubmit={handleSaveEdit} className="flex flex-1 flex-col space-y-3 text-xs font-sans">
          <div className="flex items-center justify-between border-b border-[#EBDDE2] pb-2">
            <span className="font-medium uppercase tracking-[0.14em] text-[11px] text-[#804B5B]">
              Edit Entry
            </span>
            <select
              value={editForm.type}
              onChange={(e) => setEditForm({ ...editForm, type: e.target.value as ReadingItemType })}
              className="bg-transparent text-xs font-medium text-[#2E1F24] focus:outline-none"
            >
              <option value="book">Book</option>
              <option value="article">Article</option>
            </select>
          </div>

          {error && <p className="text-xs text-[#804B5B]">{error}</p>}

          <div>
            <label className="block text-[11px] text-[#8C7078]">Title *</label>
            <input
              type="text"
              required
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#8C7078]">Author</label>
              <input
                type="text"
                value={editForm.author}
                onChange={(e) => setEditForm({ ...editForm, author: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8C7078]">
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#8C7078]">Year</label>
              <input
                type="number"
                value={editForm.year}
                onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8C7078]">Genre</label>
              <input
                type="text"
                value={editForm.genre}
                onChange={(e) => setEditForm({ ...editForm, genre: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#8C7078]">Read Date *</label>
              <input
                type="date"
                required
                value={editForm.readDate}
                onChange={(e) => setEditForm({ ...editForm, readDate: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8C7078]">Rating</label>
              <div className="flex items-center gap-0.5 pt-1.5">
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
                        <IconStarFilled size={16} className="text-[#C4A46E]" />
                      ) : (
                        <IconStar size={16} className="text-[#E5D7DC]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#8C7078]">Link / URL</label>
            <input
              type="url"
              value={editForm.url}
              onChange={(e) => setEditForm({ ...editForm, url: e.target.value })}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8C7078]">Tags (comma-separated)</label>
            <input
              type="text"
              value={editForm.tags}
              onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8C7078]">Notes</label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              rows={2}
              className={inputClass}
            />
          </div>

          <div className="mt-auto flex items-center justify-end gap-4 pt-3">
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setError(null);
              }}
              className="text-xs font-medium text-[#8C7078] hover:text-[#2E1F24] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="text-xs font-medium text-[#804B5B] underline underline-offset-4 hover:text-[#2E1F24] disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </article>
    );
  }

  /* ==================== EDITORIAL ROW VARIANT (ARTICLES & ESSAYS) ==================== */
  if (variant === 'editorial') {
    const num = index !== undefined ? String(index + 1).padStart(2, '0') : null;
    const bylineParts = [item.author, item.publication, item.year ? String(item.year) : null].filter(Boolean);

    return (
      <article className="group border-b border-[#EBDDE2]/85 py-8 sm:py-10 transition-colors duration-300 hover:border-[#C395A3]">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[190px_minmax(0,1fr)_auto] md:gap-10 items-start">
          {/* Left metadata column */}
          <div className="flex items-baseline justify-between md:flex-col md:gap-2">
            <div className="flex items-baseline gap-3">
              {num && (
                <span className="font-serif italic text-xl text-[#B37B8B] tabular-nums">
                  {num}
                </span>
              )}
              <span className="font-sans text-xs text-[#8C7078]">
                {formatReadDate(item.readDate)}
              </span>
            </div>

            <div className="flex items-center gap-2.5 md:flex-col md:items-start md:gap-1.5">
              {item.rating && (
                <div className="flex items-center gap-0.5 text-[#C4A46E]" title={`${item.rating}/5 stars`}>
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <IconStarFilled key={i} size={11} />
                  ))}
                </div>
              )}
              {item.genre && (
                <span className="font-sans text-[11px] text-[#987E87]">
                  {item.genre}
                </span>
              )}
            </div>
          </div>

          {/* Center essay title, byline & reading note */}
          <div className="min-w-0 max-w-3xl space-y-2.5">
            {isConfirmingDelete && (
              <div className="mb-3 flex items-center justify-between gap-2 border-y border-[#DFB9C2] py-2 text-xs font-sans">
                <span className="text-[#4A2934]">Remove this essay?</span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setIsConfirmingDelete(false)}
                    disabled={isDeleting}
                    className="text-[#8C7078] hover:text-[#2E1F24] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="font-medium text-[#804B5B] underline underline-offset-4 hover:text-[#2E1F24] cursor-pointer"
                  >
                    {isDeleting ? 'Removing…' : 'Remove'}
                  </button>
                </div>
              </div>
            )}

            {error && <p className="text-xs text-[#804B5B] font-sans">{error}</p>}

            <h3 className="font-serif font-medium text-[26px] sm:text-[30px] leading-[1.18] tracking-[-0.015em] text-[#2E1F24] group-hover:text-[#9C6273] transition-colors duration-300">
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline decoration-[#D7B9C3] underline-offset-4"
                >
                  {item.title}
                </a>
              ) : (
                item.title
              )}
            </h3>

            {bylineParts.length > 0 && (
              <p className="font-sans text-xs text-[#8C7078] tabular-nums">
                {bylineParts.join(' · ')}
              </p>
            )}

            {item.description && (
              <p className="pt-1 font-sans text-[14px] leading-[1.7] text-[#5C444D]">
                {item.description}
              </p>
            )}
          </div>

          {/* Right action column */}
          <div className="flex items-center gap-5 md:flex-col md:items-end md:gap-3 pt-1 text-xs font-sans shrink-0">
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#804B5B] hover:text-[#2E1F24] transition-colors"
              >
                <span>Read</span>
                <IconArrowRight
                  size={13}
                  strokeWidth={1.7}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
            )}

            {canEdit && !isConfirmingDelete && (
              <div className="flex items-center gap-3 text-[11px] opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  aria-label={`Edit ${item.title}`}
                  className="text-[#8C7078] hover:text-[#2E1F24] transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(true)}
                  aria-label={`Delete ${item.title}`}
                  className="text-[#8C7078] hover:text-[#804B5B] transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }

  /* ==================== GRID VARIANT (BOOKS WITH 3D COVERS) ==================== */
  const subtitleParts = [
    item.author ? `by ${item.author}` : null,
    !isBook && item.publication ? item.publication : null,
    metaLine || null,
  ].filter(Boolean);

  return (
    <>
      <article className="group relative flex h-full flex-col border-t border-[#EBDDE2] pt-6 pb-4 transition-colors duration-300 hover:border-[#C395A3]">
        <div className="relative flex flex-1 flex-col">
          <div className="mb-3.5 flex items-center justify-between gap-2 text-[11px] font-sans">
            <div className="flex items-center gap-2 text-[#8C7078]">
              {item.rating && (
                <div className="flex items-center gap-0.5 text-[#C4A46E]" title={`${item.rating}/5 stars`}>
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <IconStarFilled key={i} size={11} />
                  ))}
                </div>
              )}
              {item.rating && item.genre && <span className="text-[#D7B9C3]">·</span>}
              {item.genre && <span className="text-[#804B5B]">{item.genre}</span>}
            </div>

            {canEdit && !isConfirmingDelete && (
              <div className="flex items-center gap-3 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  aria-label={`Edit ${item.title}`}
                  className="text-[#8C7078] hover:text-[#2E1F24] transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(true)}
                  aria-label={`Delete ${item.title}`}
                  className="text-[#8C7078] hover:text-[#804B5B] transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          {isConfirmingDelete && (
            <div className="mb-3 flex items-center justify-between gap-2 border-y border-[#DFB9C2] py-2 text-xs font-sans">
              <span className="text-[#4A2934]">Remove this item?</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(false)}
                  disabled={isDeleting}
                  className="text-[#8C7078] hover:text-[#2E1F24] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="font-medium text-[#804B5B] underline underline-offset-4 hover:text-[#2E1F24] cursor-pointer"
                >
                  {isDeleting ? 'Removing…' : 'Remove'}
                </button>
              </div>
            </div>
          )}

          {error && <p className="mb-2 text-xs text-[#804B5B] font-sans">{error}</p>}

          <div className="flex gap-5">
            {isBook && (
              <button
                type="button"
                onClick={() => setIsInspectingPedestal(true)}
                title="Inspect on rotating pedestal"
                className="shrink-0 pt-0.5 text-left focus:outline-none cursor-pointer"
              >
                <BookCover book={item} size="sm" interactiveTilt />
              </button>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="font-serif font-medium text-[21px] leading-[1.25] tracking-[-0.01em] text-[#2E1F24] group-hover:text-[#9C6273] transition-colors duration-300">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline decoration-[#D7B9C3] underline-offset-4"
                  >
                    {item.title}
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

              {subtitleParts.length > 0 && (
                <p className="mt-1.5 font-sans text-xs text-[#8C7078] tabular-nums">
                  {subtitleParts.join(' · ')}
                </p>
              )}

              {item.description && (
                <p className="mt-3.5 border-l border-[#E0CCD3] pl-3.5 text-[12.5px] font-sans leading-[1.65] text-[#6C525B] line-clamp-3">
                  {item.description}
                </p>
              )}
            </div>
          </div>

          <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-[#987E87]">
            <span>{formatReadDate(item.readDate)}</span>

            <div className="flex flex-wrap items-center gap-3">
              {item.tags && item.tags.slice(0, 2).map((tag) => {
                const isSelected = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTagClick && onTagClick(tag)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'font-medium text-[#804B5B] underline underline-offset-4'
                        : 'text-[#A88D96] hover:text-[#4A2934]'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#804B5B] hover:text-[#2E1F24]"
                >
                  <span>Read</span>
                  <IconArrowRight size={11} />
                </a>
              )}
            </div>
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
