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
      <div className="mb-2.5 sm:mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-[#8C7078] truncate">
          {title}
        </p>
        {icon && (
          <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4E9EC] text-[#9C6273] border border-[#EBDDE2]">
            {icon}
          </span>
        )}
      </div>
      <p className="mb-1 text-3xl sm:text-4xl font-medium tracking-tight font-serif text-[#2E1F24] tabular-nums">
        {value}
      </p>
      {subtitle && (
        <p className="text-[11px] sm:text-xs font-sans text-[#8C7078] mt-1 line-clamp-2">
          {subtitle}
        </p>
      )}
    </div>
  );
}
