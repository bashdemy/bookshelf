'use client';

import Link from 'next/link';
import { IconLogin, IconSparkles } from '@tabler/icons-react';

export default function AuthPrompt() {
  return (
    <aside
      aria-label="Public viewer mode notice"
      className="fixed bottom-5 left-5 z-40 hidden sm:block animate-fadeIn"
    >
      <div
        className="flex items-center gap-3 rounded-full py-1.5 pl-4 pr-1.5 bg-white/95 backdrop-blur-md"
        style={{
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <span className="flex items-center gap-1.5 text-xs font-sans text-[#6C525B]">
          <IconSparkles size={13} className="text-[#C4A46E]" />
          <span>
            Visiting <strong className="font-medium text-[#2E1F24]">bashdemy</strong>&apos;s bookshelf
          </span>
        </span>
        <Link
          href="/login"
          className="whimsical-btn-primary text-xs py-1.5 px-3.5"
        >
          <IconLogin size={13} />
          <span>Sign In</span>
        </Link>
      </div>
    </aside>
  );
}
