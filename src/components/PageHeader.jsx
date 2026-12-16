import React from 'react';

export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="h-16 shrink-0 bg-white/90 backdrop-blur border-b border-slate-200 flex items-center justify-between px-7 sticky top-0 z-10">
      <h1 className="m-0 text-[18px] font-extrabold text-ink tracking-tight">{title}</h1>
      <div className="flex items-center gap-3">
        {subtitle && <div className="text-[12.5px] text-slate-400">{subtitle}</div>}
        {actions}
      </div>
    </div>
  );
}
