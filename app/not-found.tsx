import Link from 'next/link';
import { IconArrowLeft, IconBooks, IconSparkles } from '@tabler/icons-react';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16 sm:px-6">
      <div className="whimsical-card w-full p-8 sm:p-12 text-center animate-fadeIn">
        <div className="pastel-pill mb-4">
          <IconSparkles size={11} className="text-[#C4A46E]" />
          <span>404 · Page Not Found</span>
        </div>

        <h1 className="font-serif italic font-normal text-4xl sm:text-5xl text-[#2E1F24] leading-tight">
          This page slipped off the shelf
        </h1>

        <p className="mx-auto mt-3 max-w-md font-sans text-sm text-[#6C525B] leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or may have moved. Head back to the bookshelf to keep browsing.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="whimsical-btn-primary text-xs py-2.5 px-5">
            <IconArrowLeft size={14} />
            <span>Back Home</span>
          </Link>
          <Link href="/books" className="whimsical-btn-secondary text-xs py-2.5 px-5">
            <IconBooks size={14} />
            <span>Browse Books</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
