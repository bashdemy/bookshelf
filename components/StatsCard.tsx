'use client';

import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
}

export default function StatsCard({ title, value, subtitle, icon }: StatsCardProps) {
  return (
    <div className="whimsical-card p-4 sm:p-6">
      <div className="mb-2 sm:mb-3 flex items-center justify-between">
        <p className="text-[11px] sm:text-xs font-sans font-bold uppercase tracking-wider text-pink-700/90 flex items-center gap-1.5 truncate">
          <span>{title}</span>
        </p>
        {icon && (
          <span className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-pink-100/80 text-pink-600 shadow-2xs">
            {icon}
          </span>
        )}
      </div>
      <p className="mb-0.5 sm:mb-1 text-2xl sm:text-4xl font-bold tracking-tight font-serif text-pink-950">
        {value}
      </p>
      {subtitle && (
        <p className="text-[11px] sm:text-xs font-sans text-pink-600/80 mt-0.5 sm:mt-1 line-clamp-2">
          {subtitle}
        </p>
      )}
    </div>
  );
}
