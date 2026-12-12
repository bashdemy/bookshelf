'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  IconCheck,
  IconCopy,
  IconPlayerPause,
  IconPlayerPlay,
  IconRotateClockwise,
  IconStar,
  IconStarFilled,
  IconX,
} from '@tabler/icons-react';
import { getBookSpineColor, GOLD_FOIL_RULE } from './BookSpine';

export interface PedestalBook {
  id: string;
  title: string;
  author?: string;
  year?: number;
  pages?: number;
  genre?: string;
  rating?: number;
  description?: string;
  spineColor?: string;
  cubbyRoman?: string;
}

interface BookPedestalStageProps {
  book: PedestalBook;
  onClose: () => void;
  compact?: boolean;
}

const MOTES = [
  { left: '26%', top: '34%', delay: '0s', size: 3 },
  { left: '72%', top: '28%', delay: '1.4s', size: 2.5 },
  { left: '38%', top: '58%', delay: '2.6s', size: 2 },
  { left: '64%', top: '52%', delay: '0.8s', size: 3 },
  { left: '48%', top: '24%', delay: '3.4s', size: 2 },
  { left: '56%', top: '64%', delay: '4.1s', size: 2.5 },
];

export default function BookPedestalStage({
  book,
  onClose,
  compact = false,
}: BookPedestalStageProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [manualAngle, setManualAngle] = useState<number | null>(null);
  const [copiedTitle, setCopiedTitle] = useState(false);
  const dragRef = useRef<{ startX: number; baseAngle: number } | null>(null);

  const clothColor = getBookSpineColor(book);
  const bookW = compact ? 128 : 148;
  const bookH = compact ? 186 : 216;
  const bookDepth = Math.round(
    Math.max(24, Math.min(40, 22 + ((book.pages || 280) / 36)))
  );
  const halfDepth = bookDepth / 2;
  const pageInset = 3;
  const pageW = bookW - pageInset;
  const pageH = bookH - pageInset * 2;
  const authorLast = (book.author || '').split(' ').pop() || '';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const current = manualAngle ?? -22;
    dragRef.current = { startX: e.clientX, baseAngle: current };
    setManualAngle(current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const deltaX = e.clientX - dragRef.current.startX;
    setManualAngle(dragRef.current.baseAngle + deltaX * 0.65);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
      dragRef.current = null;
    }
  };

  const handleToggleSpin = () => {
    if (manualAngle !== null) {
      setManualAngle(null);
      setIsPaused(false);
    } else {
      setIsPaused((prev) => !prev);
    }
  };

  const handleCopyTitle = () => {
    navigator.clipboard.writeText(book.title);
    setCopiedTitle(true);
    setTimeout(() => setCopiedTitle(false), 1800);
  };

  const isAutoSpinning = manualAngle === null && !isPaused;

  return (
    <div className="overflow-hidden rounded-[26px] border border-[#E5D3D9] bg-white shadow-[0_24px_60px_-18px_rgba(62,34,44,0.18)] animate-fadeIn">
      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 xl:grid-cols-[minmax(0,330px)_minmax(0,1fr)]'}`}>
        {/* ==================== ILLUMINATED PEDESTAL VITRINE ==================== */}
        <div
          className={`relative flex flex-col items-center justify-between overflow-hidden select-none ${
            compact ? 'min-h-[340px] pt-6 pb-4 px-4' : 'min-h-[390px] pt-8 pb-5 px-6'
          }`}
          style={{
            background:
              'radial-gradient(ellipse 85% 65% at 50% 24%, #7A5462 0%, #593B46 52%, #3D262F 100%)',
          }}
        >
          {/* Recessed overhead champagne sconce */}
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <div
              className="h-2 w-24 rounded-b-full"
              style={{
                background: 'linear-gradient(90deg, #9C7C4B, #F3E2BE, #C7A46C, #F3E2BE, #9C7C4B)',
                boxShadow: '0 2px 12px rgba(246, 226, 185, 0.7)',
              }}
            />
            <div
              className="h-1.5 w-16 rounded-b-full blur-[2px]"
              style={{ background: 'rgba(255, 248, 232, 0.95)' }}
            />
          </div>

          {/* Volumetric overhead spotlight beam */}
          <div
            className="pedestal-spotlight-beam pointer-events-none absolute inset-x-0 top-0 bottom-8"
            style={{
              background:
                'linear-gradient(180deg, rgba(255, 245, 224, 0.44) 0%, rgba(248, 226, 206, 0.2) 48%, rgba(244, 214, 208, 0.05) 86%, transparent 100%)',
              clipPath: 'polygon(40% 0%, 60% 0%, 92% 100%, 8% 100%)',
              filter: 'blur(8px)',
            }}
          />

          {/* Soft golden halo behind the book */}
          <div
            className="pointer-events-none absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 h-56 w-56 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(252, 234, 204, 0.28) 0%, rgba(226, 182, 194, 0.12) 48%, transparent 72%)',
            }}
          />

          {/* Subtle rising golden light motes */}
          {MOTES.map((mote, idx) => (
            <span
              key={idx}
              className="pedestal-mote pointer-events-none absolute rounded-full"
              style={{
                left: mote.left,
                top: mote.top,
                width: mote.size,
                height: mote.size,
                background: '#FBF0D7',
                boxShadow: '0 0 8px rgba(251, 240, 215, 0.9)',
                animationDelay: mote.delay,
              }}
            />
          ))}

          {/* Interactive 3D Rotating Book */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="pedestal-scene relative z-10 flex flex-1 w-full items-center justify-center cursor-grab active:cursor-grabbing touch-none py-4"
            aria-label="Interactive 3D rotating book — drag to inspect"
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
                        transform: `rotateX(-7deg) rotateY(${manualAngle}deg)`,
                        transition: dragRef.current ? 'none' : 'transform 220ms ease-out',
                      }
                    : undefined
                }
              >
                {/* FRONT COVER */}
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    transform: `translateZ(${halfDepth}px)`,
                    borderRadius: '2px 7px 7px 2px',
                    backgroundColor: clothColor,
                    backgroundImage: [
                      'linear-gradient(90deg, rgba(34,18,24,0.34) 0%, rgba(34,18,24,0.1) 4%, rgba(255,250,245,0.26) 7%, transparent 15%)',
                      'linear-gradient(135deg, rgba(255,248,236,0.28) 0%, transparent 48%, rgba(34,18,24,0.2) 100%)',
                      'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)',
                    ].join(','),
                    boxShadow: 'inset 0 0 0 1px rgba(255, 248, 236, 0.18)',
                    backfaceVisibility: 'hidden',
                  }}
                >
                  {/* Double-ruled antique gold frame */}
                  <div
                    className="pointer-events-none absolute inset-[9px] rounded-[2px] border"
                    style={{
                      borderColor: 'rgba(244, 229, 194, 0.72)',
                      boxShadow: 'inset 0 0 0 2px rgba(58, 34, 42, 0.14), inset 0 0 0 3px rgba(244, 229, 194, 0.35)',
                    }}
                  />
                  {/* Corner flourishes */}
                  <span className="pointer-events-none absolute top-[13px] left-[13px] text-[7px] text-[#F4E5C2]/80">✦</span>
                  <span className="pointer-events-none absolute top-[13px] right-[13px] text-[7px] text-[#F4E5C2]/80">✦</span>
                  <span className="pointer-events-none absolute bottom-[13px] left-[13px] text-[7px] text-[#F4E5C2]/80">✦</span>
                  <span className="pointer-events-none absolute bottom-[13px] right-[13px] text-[7px] text-[#F4E5C2]/80">✦</span>

                  <div className="relative z-10 flex h-full flex-col items-center justify-between px-4 py-6 text-center">
                    <span className="text-[9px] font-sans uppercase tracking-[0.22em] text-[#F4E5C2]/85">
                      {book.cubbyRoman ? `No. ${book.cubbyRoman}` : 'Edition'}
                    </span>

                    <div className="flex flex-col items-center gap-2">
                      <span
                        className="font-serif font-semibold leading-[1.15] line-clamp-4 text-[#FDF8F2]"
                        style={{
                          fontSize: compact ? 14 : 16,
                          textShadow: '0 1px 3px rgba(34,18,24,0.42)',
                        }}
                      >
                        {book.title}
                      </span>
                      <span className="h-px w-8 opacity-80" style={{ background: GOLD_FOIL_RULE }} />
                    </div>

                    {book.author ? (
                      <span
                        className="font-serif italic text-[#FDF8F2]/90 truncate max-w-[92%]"
                        style={{ fontSize: compact ? 10.5 : 11.5 }}
                      >
                        {book.author}
                      </span>
                    ) : (
                      <span className="text-[#F4E5C2]/80 text-[10px]">✦</span>
                    )}
                  </div>
                </div>

                {/* BACK COVER */}
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    transform: `rotateY(180deg) translateZ(${halfDepth}px)`,
                    borderRadius: '7px 2px 2px 7px',
                    backgroundColor: clothColor,
                    backgroundImage: [
                      'linear-gradient(270deg, rgba(34,18,24,0.34) 0%, rgba(255,250,245,0.22) 7%, transparent 15%)',
                      'linear-gradient(225deg, rgba(255,248,236,0.18) 0%, transparent 55%, rgba(34,18,24,0.24) 100%)',
                      'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)',
                    ].join(','),
                    backfaceVisibility: 'hidden',
                  }}
                >
                  <div
                    className="pointer-events-none absolute inset-[9px] rounded-[2px] border"
                    style={{ borderColor: 'rgba(244, 229, 194, 0.55)' }}
                  />
                  <div className="flex h-full flex-col items-center justify-center gap-2.5 px-5 text-center">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-full border text-sm text-[#F4E5C2]"
                      style={{ borderColor: 'rgba(244, 229, 194, 0.65)' }}
                    >
                      ✦
                    </span>
                    {book.genre && (
                      <span className="text-[9px] font-sans uppercase tracking-[0.2em] text-[#F4E5C2]/85">
                        {book.genre}
                      </span>
                    )}
                    <span className="h-px w-8 opacity-60" style={{ background: GOLD_FOIL_RULE }} />
                    <span className="font-serif italic text-[10px] text-[#FDF8F2]/80">
                      {book.year
                        ? book.year > 0
                          ? book.year
                          : `${Math.abs(book.year)} BC`
                        : 'Personal Library'}
                      {book.pages ? ` · ${book.pages} pp` : ''}
                    </span>
                  </div>
                </div>

                {/* SPINE (LEFT FACE) */}
                <div
                  className="absolute top-0 bottom-0 left-0 overflow-hidden"
                  style={{
                    width: bookDepth,
                    transform: `rotateY(-90deg) translateZ(${halfDepth}px)`,
                    backgroundColor: clothColor,
                    backgroundImage: [
                      'linear-gradient(90deg, rgba(34,18,24,0.34) 0%, rgba(255,248,236,0.24) 24%, rgba(34,18,24,0.08) 72%, rgba(34,18,24,0.38) 100%)',
                      'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)',
                    ].join(','),
                  }}
                >
                  <span className="absolute left-1 right-1 top-3 h-[1.5px]" style={{ background: GOLD_FOIL_RULE }} />
                  <span className="absolute left-1 right-1 top-5 h-px opacity-75" style={{ background: GOLD_FOIL_RULE }} />
                  <span className="absolute left-1 right-1 bottom-5 h-px opacity-75" style={{ background: GOLD_FOIL_RULE }} />
                  <span className="absolute left-1 right-1 bottom-3 h-[1.5px]" style={{ background: GOLD_FOIL_RULE }} />

                  <div className="absolute inset-x-0 top-8 bottom-8 flex items-center justify-center overflow-hidden px-0.5">
                    <span className="font-serif uppercase tracking-[0.14em] whitespace-nowrap [writing-mode:vertical-rl] rotate-180 overflow-hidden text-ellipsis max-h-full font-semibold text-[10px] text-[#FDF8F2]">
                      {book.title}
                    </span>
                  </div>
                  {authorLast && (
                    <span className="absolute inset-x-0 bottom-[22px] text-center font-serif italic text-[7.5px] text-[#FDF8F2]/85 truncate px-0.5">
                      {authorLast.slice(0, 7)}
                    </span>
                  )}
                </div>

                {/* PAGE BLOCK FORE-EDGE (RIGHT FACE) */}
                <div
                  className="absolute"
                  style={{
                    width: bookDepth - 4,
                    height: pageH,
                    top: pageInset,
                    left: bookW - (bookDepth - 4) / 2 - pageInset,
                    transform: `rotateY(90deg)`,
                    background:
                      'repeating-linear-gradient(90deg, #FBF6EC 0px, #FBF6EC 1.5px, #E7DAC4 1.5px, #E7DAC4 3px)',
                    boxShadow: 'inset 0 0 8px rgba(84, 58, 42, 0.2)',
                  }}
                />

                {/* GILDED PAGE TOP EDGE */}
                <div
                  className="absolute"
                  style={{
                    width: pageW,
                    height: bookDepth - 4,
                    left: 0,
                    top: pageInset - (bookDepth - 4) / 2,
                    transform: 'rotateX(90deg)',
                    background:
                      'linear-gradient(90deg, #D5B883 0%, #F4E7CA 45%, #DEC390 100%)',
                    boxShadow: 'inset 0 0 6px rgba(104, 76, 38, 0.25)',
                  }}
                />

                {/* PAGE BOTTOM EDGE */}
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

          {/* ==================== SCULPTED ALABASTER & GOLD PEDESTAL ==================== */}
          <div className="relative z-10 flex w-full flex-col items-center -mt-2">
            {/* Soft elliptical shadow cast by floating book */}
            <div
              className="pedestal-contact-shadow pointer-events-none -mb-3.5 z-20 h-4 w-32 rounded-full blur-[5px]"
              style={{ background: 'rgba(34, 18, 24, 0.52)' }}
            />

            {/* Pedestal illuminated marble top surface */}
            <div
              className="relative z-10 h-7 w-48 rounded-[50%]"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 42%, #FFFDF9 0%, #F7ECEE 54%, #E3CFD5 100%)',
                boxShadow:
                  '0 0 26px rgba(251, 236, 206, 0.45), inset 0 1px 2px rgba(255, 255, 255, 0.95)',
                border: '1px solid rgba(236, 214, 173, 0.85)',
              }}
            />

            {/* Antique brushed gold collar */}
            <div
              className="-mt-3.5 h-3.5 w-48 rounded-b-[50%]"
              style={{
                background:
                  'linear-gradient(90deg, #9D7C49 0%, #E7D2A7 26%, #F8EED6 50%, #CFAF77 76%, #8B6C3C 100%)',
                boxShadow: '0 6px 14px rgba(28, 14, 19, 0.4)',
              }}
            />

            {/* Fluted blush-alabaster column shaft */}
            <div
              className="-mt-1 h-12 w-40 rounded-b-xl overflow-hidden"
              style={{
                background: [
                  'linear-gradient(180deg, rgba(58, 34, 42, 0.22) 0%, transparent 26%, rgba(44, 24, 31, 0.34) 100%)',
                  'repeating-linear-gradient(90deg, #EAD9DE 0px, #FCF7F8 6px, #DFC9D0 11px, #F6ECEF 16px)',
                ].join(','),
                boxShadow: '0 10px 24px rgba(24, 12, 16, 0.42)',
              }}
            />
          </div>

          {/* Interactive turntable controls */}
          <div className="relative z-20 mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSpin}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-sans font-medium text-[#FAF4F6] backdrop-blur-md transition-colors hover:bg-white/20"
            >
              {isAutoSpinning ? <IconPlayerPause size={12} /> : <IconPlayerPlay size={12} />}
              <span>{isAutoSpinning ? 'Pause' : 'Rotate'}</span>
            </button>
            {manualAngle !== null && (
              <button
                type="button"
                onClick={() => {
                  setManualAngle(null);
                  setIsPaused(false);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-sans font-medium text-[#F4E5C2] backdrop-blur-md transition-colors hover:bg-white/20"
                title="Resume continuous rotation"
              >
                <IconRotateClockwise size={12} />
                <span>Auto</span>
              </button>
            )}
            <span className="text-[10px] font-sans tracking-wide text-[#EBDCE1]/75 hidden sm:inline">
              Drag to inspect 360°
            </span>
          </div>
        </div>

        {/* ==================== EDITORIAL CURATION DETAILS ==================== */}
        <div className={`relative flex flex-col justify-between bg-white ${compact ? 'p-5' : 'p-6 sm:p-8'}`}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Return book to shelf"
            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#EBDDE2] bg-[#FAF6F7] text-[#804B5B] transition-colors hover:bg-[#F4E9EC] hover:text-[#2E1F24]"
          >
            <IconX size={15} />
          </button>

          <div>
            <div className="mb-2.5 flex flex-wrap items-center gap-2 pr-10">
              {book.cubbyRoman && (
                <span className="pastel-pill">Cubby {book.cubbyRoman}</span>
              )}
              {book.genre && (
                <span className="rounded-full border border-[#EFE2E6] bg-[#FCF9FA] px-2.5 py-0.5 text-[11px] font-sans font-medium text-[#804B5B]">
                  {book.genre}
                </span>
              )}
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl font-medium leading-[1.15] text-[#2E1F24] pr-8">
              {book.title}
            </h3>

            {book.author && (
              <p className="mt-1.5 font-sans text-sm text-[#6C525B]">
                by <span className="font-medium text-[#4A2934]">{book.author}</span>
              </p>
            )}

            {/* Metadata row */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-y border-[#F1E6EA] py-3 text-xs font-sans text-[#80636C] tabular-nums">
              {book.year && (
                <span>{book.year > 0 ? book.year : `${Math.abs(book.year)} BC`}</span>
              )}
              {book.year && book.pages && <span className="text-[#D7B9C3]">·</span>}
              {book.pages && <span>{book.pages} pages</span>}
              {book.rating && book.rating > 0 && (
                <>
                  <span className="text-[#D7B9C3]">·</span>
                  <span
                    className="inline-flex items-center gap-0.5 text-[#C4A46E]"
                    aria-label={`${book.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) =>
                      i < (book.rating || 0) ? (
                        <IconStarFilled key={i} size={13} />
                      ) : (
                        <IconStar key={i} size={13} className="text-[#E5D7DC]" />
                      )
                    )}
                  </span>
                </>
              )}
            </div>

            {book.description && (
              <p className="mt-4 rounded-2xl border border-[#F1E6EA] bg-[#FCF9FA] p-4 font-sans text-[13.5px] leading-relaxed text-[#5C444D]">
                {book.description}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleCopyTitle}
              className="whimsical-btn-secondary text-xs py-2.5 px-4"
            >
              {copiedTitle ? (
                <IconCheck size={14} className="text-[#6F8F7D]" />
              ) : (
                <IconCopy size={14} />
              )}
              <span>{copiedTitle ? 'Title copied' : 'Copy title'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="whimsical-btn-primary text-xs py-2.5 px-5"
            >
              <span>Return to shelf</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookPedestalModal({
  book,
  onClose,
}: {
  book: PedestalBook;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const lenis = (window as Window & { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      lenis?.start();
    };
  }, [onClose]);

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1F24]/55 backdrop-blur-sm p-3 sm:p-6 animate-fadeIn overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Inspecting ${book.title}`}
    >
      <div
        className="w-full max-w-3xl my-auto max-h-[92vh] overflow-y-auto rounded-[26px]"
        onClick={(e) => e.stopPropagation()}
      >
        <BookPedestalStage book={book} onClose={onClose} compact={false} />
      </div>
    </div>
  );
}
