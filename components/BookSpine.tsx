'use client';

import React from 'react';
import type { PhysicalBook } from '@/lib/shelf-data';

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/* ================================================================
   MUTED FRENCH COLLECTOR LINEN PALETTE
   Curated dusty rose, antique mauve, cashmere taupe, and botanical hues
   ================================================================ */
export const COLLECTOR_PALETTE = [
  '#C28E9A', // Rose Poudré
  '#B07C8A', // Antique Mauve
  '#CFA2A6', // Ballet Silk
  '#9E6B79', // Pressed Rosebud
  '#C8A69E', // Cameo Blush
  '#9D8395', // French Lilac Dust
  '#B396A6', // Heather Mist
  '#8C9B97', // Celadon Sage
  '#8996A6', // Parisian Slate
  '#BEA48B', // Champagne Linen
  '#8D5F6E', // Velvet Mulberry
  '#B58A82', // Terracotta Rose
];

export const GOLD_FOIL_RULE =
  'linear-gradient(90deg, transparent, #D7BD8C 22%, #F3E5C3 50%, #D7BD8C 78%, transparent)';

export const GOLD_FOIL_SOLID =
  'linear-gradient(135deg, #F5E9CE 0%, #D5B883 48%, #B29058 82%, #EFE0BE 100%)';

export function getBookSpineColor(book: { spineColor?: string; title: string; id?: string }): string {
  const hash = hashString((book.id || '') + book.title);
  return COLLECTOR_PALETTE[hash % COLLECTOR_PALETTE.length];
}

interface BookSpineProps {
  book: PhysicalBook;
  selected?: boolean;
  onClick?: () => void;
}

export default function BookSpine({ book, selected = false, onClick }: BookSpineProps) {
  const seed = hashString(book.id);
  const base = getBookSpineColor(book);

  const width = Math.round(Math.max(30, Math.min(52, 26 + book.pages / 24)));
  const height = 170 + (seed % 6) * 8;
  const author = book.author.split(' ').pop() ?? '';

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${book.title} — ${book.author}`}
      aria-pressed={selected}
      className="book-spine group relative shrink-0 select-none focus:outline-none cursor-pointer"
      style={{
        width,
        height,
        transform: selected ? 'translateY(-14px) scale(1.02)' : undefined,
      }}
    >
      <span
        className="absolute inset-0 overflow-hidden rounded-[3px_3px_2px_2px]"
        style={{
          backgroundColor: base,
          backgroundImage: [
            'linear-gradient(90deg, rgba(34,18,24,0.28) 0%, rgba(255,250,245,0.26) 18%, rgba(255,250,245,0.06) 44%, rgba(34,18,24,0.08) 78%, rgba(34,18,24,0.34) 100%)',
            'radial-gradient(ellipse at 50% 14%, rgba(255,248,238,0.24), transparent 58%)',
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 3px)',
          ].join(','),
          boxShadow: selected
            ? '0 0 0 1.5px #E6D2AA, 0 16px 26px -6px rgba(62, 34, 44, 0.38)'
            : 'inset 0 -2px 0 rgba(34,18,24,0.18), 2px 0 4px rgba(62, 34, 44, 0.12)',
        }}
      >
        {/* Antique gold foil bands */}
        <span className="absolute left-1 right-1 top-2.5 h-[1.5px]" style={{ background: GOLD_FOIL_RULE }} />
        <span className="absolute left-1 right-1 top-4 h-px opacity-75" style={{ background: GOLD_FOIL_RULE }} />
        <span className="absolute left-1 right-1 bottom-4 h-px opacity-75" style={{ background: GOLD_FOIL_RULE }} />
        <span className="absolute left-1 right-1 bottom-2.5 h-[1.5px]" style={{ background: GOLD_FOIL_RULE }} />

        {/* Subtle publisher emblem */}
        <span className="absolute left-0 right-0 top-[21px] text-center text-[7px] text-[#F4E6C8] opacity-90 select-none">
          ✦
        </span>

        {/* Vertical serif title */}
        <span className="absolute left-[3px] right-[3px] top-[32px] bottom-[30px] flex items-center justify-center overflow-hidden">
          <span
            className="font-serif uppercase tracking-[0.14em] whitespace-nowrap [writing-mode:vertical-rl] rotate-180 overflow-hidden text-ellipsis max-h-full font-semibold text-[10.5px]"
            style={{
              textShadow: '0 1px 2px rgba(34,18,24,0.34)',
              color: '#FDF8F2',
            }}
          >
            {book.title}
          </span>
        </span>

        {/* Author surname */}
        <span className="absolute left-0 right-0 bottom-[13px] text-center font-serif italic truncate px-0.5 text-[8.5px] text-[#FDF8F2]/90">
          {author.slice(0, 8)}
        </span>
      </span>
    </button>
  );
}

export function BookCover({
  book,
  size = 'md',
  className = '',
}: {
  book: { title: string; author?: string; spineColor?: string; id?: string };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const base = getBookSpineColor(book);

  const dims =
    size === 'sm'
      ? { width: 82, height: 118, titleSize: 10.5, authorSize: 8.5, pad: 'p-2.5', inset: 'inset-[6px]' }
      : size === 'lg'
      ? { width: 158, height: 228, titleSize: 15.5, authorSize: 11.5, pad: 'p-5', inset: 'inset-[11px]' }
      : { width: 124, height: 180, titleSize: 13, authorSize: 10, pad: 'p-4', inset: 'inset-[8px]' };

  return (
    <div
      className={`relative shrink-0 overflow-hidden select-none transition-transform duration-300 group-hover:scale-[1.02] group-hover:-translate-y-0.5 ${className}`}
      style={{
        width: dims.width,
        height: dims.height,
        borderRadius: '2px 7px 7px 2px',
        backgroundColor: base,
        backgroundImage: [
          'linear-gradient(90deg, rgba(34,18,24,0.34) 0%, rgba(34,18,24,0.12) 4%, rgba(255,250,245,0.28) 7%, transparent 14%)',
          'linear-gradient(135deg, rgba(255,250,245,0.22) 0%, transparent 52%, rgba(34,18,24,0.16) 100%)',
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)',
        ].join(','),
        boxShadow:
          size === 'sm'
            ? '0 8px 18px -4px rgba(62, 34, 44, 0.22), 0 2px 5px rgba(34, 18, 24, 0.08)'
            : '0 16px 32px -6px rgba(62, 34, 44, 0.26), 0 4px 12px rgba(34, 18, 24, 0.1)',
      }}
    >
      {/* Delicate gold foil frame */}
      <div
        className={`absolute ${dims.inset} rounded-[2px] border pointer-events-none`}
        style={{
          borderColor: 'rgba(243, 229, 195, 0.68)',
          boxShadow: 'inset 0 0 0 1px rgba(196, 164, 110, 0.22)',
        }}
      />

      {/* Muted satin ribbon bookmark */}
      <div
        className="absolute bottom-0 right-3.5 w-3 h-3.5 shadow-2xs"
        style={{
          background: 'linear-gradient(180deg, #CFA0AD 0%, #9E6272 100%)',
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%)',
        }}
      />

      <div className={`relative h-full flex flex-col items-center justify-between text-center ${dims.pad} z-10`}>
        <span className="text-[#F4E6C8] text-[10px] leading-none opacity-90">✦</span>

        <span
          className="font-serif font-semibold leading-[1.15] line-clamp-4 px-1 text-[#FDF8F2]"
          style={{
            fontSize: dims.titleSize,
            textShadow: '0 1px 2px rgba(34,18,24,0.34)',
          }}
        >
          {book.title}
        </span>

        <div className="flex flex-col items-center w-full">
          <span className="h-px w-6 mb-1 opacity-75" style={{ background: GOLD_FOIL_RULE }} />
          {book.author && (
            <span
              className="font-serif italic truncate max-w-[92%] text-[#FDF8F2]/90 leading-tight"
              style={{
                fontSize: dims.authorSize,
                textShadow: '0 1px 2px rgba(34,18,24,0.28)',
              }}
            >
              {book.author}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
