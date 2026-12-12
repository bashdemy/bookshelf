'use client';

import { IconHeart, IconSparkles } from '@tabler/icons-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="mt-20 border-t py-10 relative"
      style={{
        borderColor: 'var(--color-border)',
        background: 'linear-gradient(180deg, rgba(250, 246, 247, 0.2) 0%, rgba(244, 233, 236, 0.55) 100%)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-xs sm:flex-row text-[#6C525B]">
          <div className="flex items-center gap-2.5 font-sans">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F4E9EC] text-[#9C6273] border border-[#EBDDE2]">
              <IconSparkles size={12} strokeWidth={1.8} />
            </span>
            <span className="font-serif text-base font-medium text-[#2E1F24]">Bookshelf</span>
          </div>

          <div className="flex items-center gap-3.5 font-sans">
            <a
              href="https://bashdemy.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#6C525B] transition-colors hover:text-[#2E1F24] group"
            >
              <span>
                Built by{' '}
                <strong className="font-medium text-[#804B5B] underline decoration-[#D7B9C3] underline-offset-4 group-hover:decoration-[#9C6273]">
                  bashdemy
                </strong>
              </span>
              <IconHeart
                size={13}
                strokeWidth={1.6}
                fill="#FFFFFF"
                className="text-[#C395A3] transition-transform duration-300 group-hover:scale-115"
                aria-hidden="true"
              />
            </a>
            <span className="text-[#D7B9C3]">·</span>
            <span className="text-[11px] text-[#987E87] tabular-nums">© {currentYear}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
