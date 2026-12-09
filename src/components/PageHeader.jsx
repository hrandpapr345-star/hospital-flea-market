import React from 'react';

export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="h-16 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-7">
      <h1 className="m-0 text-[17px] font-bold text-ink">{title}</h1>
      <div className="flex items-center gap-3">
        {subtitle && <div className="text-[12.5px] text-slate-400">{subtitle}</div>}
        {actions}
      </div>
    </div>
  );
}
