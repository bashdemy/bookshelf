'use client';

import React, { useState, useRef } from 'react';
import { IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react';
import type { PhysicalBook } from '@/lib/shelf-data';

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export const COLLECTOR_PALETTE = [
  '#C28E9A',
  '#B07C8A',
  '#CFA2A6',
  '#9E6B79',
  '#C8A69E',
  '#9D8395',
  '#B396A6',
  '#8C9B97',
  '#8996A6',
  '#BEA48B',
  '#8D5F6E',
  '#B58A82',
];

export const GOLD_FOIL_RULE =
  'linear-gradient(90deg, transparent, #D7BD8C 22%, #F3E5C3 50%, #D7BD8C 78%, transparent)';

export function getBookSpineColor(book: { title: string; id?: string }): string {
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

  const width = Math.round(Math.max(28, Math.min(48, 25 + book.pages / 26)));
  const height = 166 + (seed % 6) * 8;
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
        transform: selected ? 'translateY(-12px) scale(1.02)' : undefined,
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
            ? '0 0 0 1.5px #E6D2AA, 0 16px 26px -6px rgba(62, 34, 44, 0.34)'
            : 'inset 0 -2px 0 rgba(34,18,24,0.18), 2px 0 4px rgba(62, 34, 44, 0.12)',
        }}
      >
        <span className="absolute left-1 right-1 top-2.5 h-[1.5px]" style={{ background: GOLD_FOIL_RULE }} />
        <span className="absolute left-1 right-1 top-4 h-px opacity-75" style={{ background: GOLD_FOIL_RULE }} />
        <span className="absolute left-1 right-1 bottom-4 h-px opacity-75" style={{ background: GOLD_FOIL_RULE }} />
        <span className="absolute left-1 right-1 bottom-2.5 h-[1.5px]" style={{ background: GOLD_FOIL_RULE }} />

        <span className="absolute left-0 right-0 top-[21px] text-center text-[7px] text-[#F4E6C8] opacity-90 select-none">
          ✦
        </span>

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

        <span className="absolute left-0 right-0 bottom-[13px] text-center font-serif italic truncate px-0.5 text-[8.5px] text-[#FDF8F2]/90">
          {author.slice(0, 8)}
        </span>
      </span>
    </button>
  );
}

export function FrontFacingShelfBook({
  book,
  shelfRoman,
}: {
  book: PhysicalBook;
  shelfRoman?: string;
}) {
  const [isPaused, setIsPaused] = useState(false);
  const [manualAngle, setManualAngle] = useState<number | null>(null);
  const dragRef = useRef<{ startX: number; baseAngle: number } | null>(null);

  const clothColor = getBookSpineColor(book);
  const bookW = 140;
  const bookH = 204;
  const bookDepth = Math.round(Math.max(22, Math.min(34, 20 + book.pages / 40)));
  const halfDepth = bookDepth / 2;
  const pageInset = 3;
  const pageW = bookW - pageInset;
  const pageH = bookH - pageInset * 2;
  const authorLast = book.author.split(' ').pop() || '';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const current = manualAngle ?? 0;
    dragRef.current = { startX: e.clientX, baseAngle: current };
    setManualAngle(current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const deltaX = e.clientX - dragRef.current.startX;
    setManualAngle(dragRef.current.baseAngle + deltaX * 0.7);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
      dragRef.current = null;
    }
  };

  const isAutoSpinning = manualAngle === null && !isPaused;

  return (
    <div className="relative mx-4 sm:mx-6 shrink-0 flex flex-col items-center select-none animate-fadeIn">
      {/* Overhead warm champagne spotlight cone shining onto the front-facing book */}
      <div
        className="pedestal-spotlight-beam pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 w-52 h-64"
        style={{
          background:
            'linear-gradient(180deg, rgba(251, 236, 204, 0.58) 0%, rgba(244, 220, 205, 0.26) 52%, rgba(235, 206, 214, 0.04) 90%, transparent 100%)',
          clipPath: 'polygon(36% 0%, 64% 0%, 98% 100%, 2% 100%)',
          filter: 'blur(8px)',
        }}
      />

      {/* Soft warm halo behind book */}
      <div
        className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 h-44 w-44 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(249, 232, 198, 0.52) 0%, rgba(226, 188, 199, 0.16) 54%, transparent 74%)',
        }}
      />

      {/* Interactive 3D front-facing rotating book */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="pedestal-scene relative z-10 cursor-grab active:cursor-grabbing touch-none pb-3"
        aria-label={`${book.title} — drag to rotate`}
      >
        <div className="pedestal-book-float relative" style={{ width: bookW, height: bookH }}>
          <div
            className={
              manualAngle === null
                ? `pedestal-book-spinner relative w-full h-full ${isPaused ? 'is-paused' : ''}`
                : 'relative w-full h-full'
            }
            style={
              manualAngle !== null
                ? {
                    transformStyle: 'preserve-3d',
                    transform: `rotateX(-5deg) rotateY(${manualAngle}deg)`,
                    transition: dragRef.current ? 'none' : 'transform 220ms ease-out',
                  }
                : undefined
            }
          >
            {/* Front Cover */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                transform: `translateZ(${halfDepth}px)`,
                borderRadius: '2px 7px 7px 2px',
                backgroundColor: clothColor,
                backgroundImage: [
                  'linear-gradient(90deg, rgba(34,18,24,0.34) 0%, rgba(34,18,24,0.1) 4%, rgba(255,250,245,0.28) 7%, transparent 15%)',
                  'linear-gradient(135deg, rgba(255,248,236,0.28) 0%, transparent 48%, rgba(34,18,24,0.18) 100%)',
                  'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)',
                ].join(','),
                boxShadow: 'inset 0 0 0 1px rgba(255, 248, 236, 0.2)',
                backfaceVisibility: 'hidden',
              }}
            >
              <div
                className="pointer-events-none absolute inset-[8px] rounded-[2px] border"
                style={{
                  borderColor: 'rgba(244, 229, 194, 0.74)',
                  boxShadow: 'inset 0 0 0 2px rgba(58, 34, 42, 0.12), inset 0 0 0 3px rgba(244, 229, 194, 0.34)',
                }}
              />
              <span className="pointer-events-none absolute top-[12px] left-[12px] text-[6.5px] text-[#F4E5C2]/80">✦</span>
              <span className="pointer-events-none absolute top-[12px] right-[12px] text-[6.5px] text-[#F4E5C2]/80">✦</span>
              <span className="pointer-events-none absolute bottom-[12px] left-[12px] text-[6.5px] text-[#F4E5C2]/80">✦</span>
              <span className="pointer-events-none absolute bottom-[12px] right-[12px] text-[6.5px] text-[#F4E5C2]/80">✦</span>

              <div className="relative z-10 flex h-full flex-col items-center justify-between px-3.5 py-5 text-center">
                <span className="text-[8px] font-sans uppercase tracking-[0.2em] text-[#F4E5C2]/85">
                  {shelfRoman ? `Shelf ${shelfRoman}` : 'Edition'}
                </span>

                <div className="flex flex-col items-center gap-2">
                  <span
                    className="font-serif font-semibold leading-[1.15] line-clamp-4 text-[#FDF8F2] text-[14.5px]"
                    style={{ textShadow: '0 1px 3px rgba(34,18,24,0.4)' }}
                  >
                    {book.title}
                  </span>
                  <span className="h-px w-7 opacity-80" style={{ background: GOLD_FOIL_RULE }} />
                </div>

                <span className="font-serif italic text-[10.5px] text-[#FDF8F2]/90 truncate max-w-[92%]">
                  {book.author}
                </span>
              </div>
            </div>

            {/* Back Cover */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                transform: `rotateY(180deg) translateZ(${halfDepth}px)`,
                borderRadius: '7px 2px 2px 7px',
                backgroundColor: clothColor,
                backgroundImage: [
                  'linear-gradient(270deg, rgba(34,18,24,0.34) 0%, rgba(255,250,245,0.22) 7%, transparent 15%)',
                  'linear-gradient(225deg, rgba(255,248,236,0.18) 0%, transparent 55%, rgba(34,18,24,0.22) 100%)',
                ].join(','),
                backfaceVisibility: 'hidden',
              }}
            >
              <div
                className="pointer-events-none absolute inset-[8px] rounded-[2px] border"
                style={{ borderColor: 'rgba(244, 229, 194, 0.55)' }}
              />
              <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full border text-xs text-[#F4E5C2]"
                  style={{ borderColor: 'rgba(244, 229, 194, 0.65)' }}
                >
                  ✦
                </span>
                <span className="text-[8px] font-sans uppercase tracking-[0.18em] text-[#F4E5C2]/85">
                  {book.genre}
                </span>
                <span className="font-serif italic text-[9.5px] text-[#FDF8F2]/80">
                  {book.year > 0 ? book.year : `${Math.abs(book.year)} BC`} · {book.pages} pp
                </span>
              </div>
            </div>

            {/* Spine */}
            <div
              className="absolute top-0 bottom-0 left-0 overflow-hidden"
              style={{
                width: bookDepth,
                transform: `rotateY(-90deg) translateZ(${halfDepth}px)`,
                backgroundColor: clothColor,
                backgroundImage:
                  'linear-gradient(90deg, rgba(34,18,24,0.32) 0%, rgba(255,248,236,0.22) 24%, rgba(34,18,24,0.08) 72%, rgba(34,18,24,0.36) 100%)',
              }}
            >
              <span className="absolute left-1 right-1 top-3 h-[1.5px]" style={{ background: GOLD_FOIL_RULE }} />
              <span className="absolute left-1 right-1 bottom-3 h-[1.5px]" style={{ background: GOLD_FOIL_RULE }} />
              <div className="absolute inset-x-0 top-7 bottom-7 flex items-center justify-center overflow-hidden px-0.5">
                <span className="font-serif uppercase tracking-[0.14em] whitespace-nowrap [writing-mode:vertical-rl] rotate-180 overflow-hidden text-ellipsis max-h-full font-semibold text-[9.5px] text-[#FDF8F2]">
                  {book.title}
                </span>
              </div>
              {authorLast && (
                <span className="absolute inset-x-0 bottom-[18px] text-center font-serif italic text-[7px] text-[#FDF8F2]/85 truncate px-0.5">
                  {authorLast.slice(0, 7)}
                </span>
              )}
            </div>

            {/* Fore-edge pages */}
            <div
              className="absolute"
              style={{
                width: bookDepth - 4,
                height: pageH,
                top: pageInset,
                left: bookW - (bookDepth - 4) / 2 - pageInset,
                transform: 'rotateY(90deg)',
                background:
                  'repeating-linear-gradient(90deg, #FBF6EC 0px, #FBF6EC 1.5px, #E7DAC4 1.5px, #E7DAC4 3px)',
              }}
            />

            {/* Gilded top edge */}
            <div
              className="absolute"
              style={{
                width: pageW,
                height: bookDepth - 4,
                left: 0,
                top: pageInset - (bookDepth - 4) / 2,
                transform: 'rotateX(90deg)',
                background: 'linear-gradient(90deg, #D5B883 0%, #F4E7CA 45%, #DEC390 100%)',
              }}
            />

            {/* Bottom edge */}
            <div
              className="absolute"
              style={{
                width: pageW,
                height: bookDepth - 4,
                left: 0,
                top: bookH - pageInset - (bookDepth - 4) / 2,
                transform: 'rotateX(-90deg)',
                background:
                  'repeating-linear-gradient(0deg, #F7F0E2 0px, #F7F0E2 1.5px, #E5D7BF 1.5px, #E5D7BF 3px)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Illuminated alabaster & brushed gold pedestal plinth resting right on the shelf */}
      <div className="relative z-10 flex flex-col items-center -mt-2 mb-0.5">
        <div
          className="pedestal-contact-shadow pointer-events-none -mb-2.5 z-20 h-3 w-28 rounded-full blur-[4px]"
          style={{ background: 'rgba(62, 34, 44, 0.34)' }}
        />
        <div
          className="relative z-10 h-4 w-40 rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, #FFFDF9 0%, #F6ECEF 58%, #E4D0D7 100%)',
            boxShadow:
              '0 0 20px rgba(246, 224, 184, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
            border: '1px solid rgba(226, 200, 152, 0.85)',
          }}
        />
        <div
          className="-mt-2 h-2.5 w-40 rounded-b-[50%]"
          style={{
            background:
              'linear-gradient(90deg, #A98854 0%, #EAD6AE 28%, #F9F0DA 50%, #D4B47C 76%, #987846 100%)',
            boxShadow: '0 4px 10px rgba(62, 34, 44, 0.2)',
          }}
        />
      </div>

      {/* Minimal spin toggle */}
      <button
        type="button"
        onClick={() => {
          if (manualAngle !== null) {
            setManualAngle(null);
            setIsPaused(false);
          } else {
            setIsPaused((prev) => !prev);
          }
        }}
        title={isAutoSpinning ? 'Pause rotation' : 'Rotate book'}
        className="absolute -top-6 right-0 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-white/85 text-[#804B5B] shadow-xs border border-[#EBDDE2] hover:bg-white hover:text-[#2E1F24] transition-colors cursor-pointer"
      >
        {isAutoSpinning ? <IconPlayerPause size={11} /> : <IconPlayerPlay size={11} />}
      </button>
    </div>
  );
}

export function BookCover({
  book,
  size = 'md',
  className = '',
  interactiveTilt = false,
}: {
  book: { title: string; author?: string; spineColor?: string; id?: string };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  interactiveTilt?: boolean;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30, active: false });
  const base = getBookSpineColor(book);

  const dims =
    size === 'sm'
      ? { width: 82, height: 118, titleSize: 10.5, authorSize: 8.5, pad: 'p-2.5', inset: 'inset-[6px]' }
      : size === 'lg'
      ? { width: 158, height: 228, titleSize: 15.5, authorSize: 11.5, pad: 'p-5', inset: 'inset-[11px]' }
      : { width: 124, height: 180, titleSize: 13, authorSize: 10, pad: 'p-4', inset: 'inset-[8px]' };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 20,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (!interactiveTilt) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 30, active: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative shrink-0 overflow-hidden select-none ${
        interactiveTilt ? 'will-change-transform' : 'transition-transform duration-300 group-hover:scale-[1.02] group-hover:-translate-y-0.5'
      } ${className}`}
      style={{
        width: dims.width,
        height: dims.height,
        borderRadius: '2px 7px 7px 2px',
        backgroundColor: base,
        transform: interactiveTilt
          ? `perspective(600px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(${tilt.active ? -3 : 0}px)`
          : undefined,
        transition: tilt.active
          ? 'transform 90ms ease-out, box-shadow 200ms ease'
          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease',
        backgroundImage: [
          'linear-gradient(90deg, rgba(34,18,24,0.34) 0%, rgba(34,18,24,0.12) 4%, rgba(255,250,245,0.28) 7%, transparent 14%)',
          'linear-gradient(135deg, rgba(255,250,245,0.22) 0%, transparent 52%, rgba(34,18,24,0.16) 100%)',
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)',
        ].join(','),
        boxShadow: tilt.active
          ? '0 14px 26px -6px rgba(62, 34, 44, 0.32), 0 4px 10px rgba(34, 18, 24, 0.12)'
          : size === 'sm'
          ? '0 8px 18px -4px rgba(62, 34, 44, 0.22), 0 2px 5px rgba(34, 18, 24, 0.08)'
          : '0 16px 32px -6px rgba(62, 34, 44, 0.26), 0 4px 12px rgba(34, 18, 24, 0.1)',
      }}
    >
      {interactiveTilt && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle 90px at ${tilt.gx}% ${tilt.gy}%, rgba(255, 246, 224, 0.34), transparent 70%)`,
          }}
        />
      )}
      <div
        className={`absolute ${dims.inset} rounded-[2px] border pointer-events-none`}
        style={{
          borderColor: 'rgba(243, 229, 195, 0.68)',
          boxShadow: 'inset 0 0 0 1px rgba(196, 164, 110, 0.22)',
        }}
      />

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
