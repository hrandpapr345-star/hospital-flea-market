import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white border border-slate-200 rounded-[14px] ${className}`}>
      {children}
    </div>
  );
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center rounded-lg font-bold text-sm px-4 py-2.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-teal-700 text-white hover:bg-teal-800',
    outline: 'bg-white border-[1.5px] border-teal-700 text-teal-700 hover:bg-teal-50',
    danger: 'bg-white border-[1.5px] border-red-200 text-red-700 hover:bg-red-50',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100',
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-slate-100 text-slate-600',
    success: 'bg-teal-50 text-teal-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
  };
  return (
    <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function StatCard({ label, value, delta, deltaTone = 'neutral' }) {
  const deltaColors = {
    neutral: 'text-slate-500',
    success: 'text-teal-700',
    warning: 'text-amber-700',
    danger: 'text-red-700',
  };
  return (
    <Card className="p-5 flex flex-col gap-2">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="text-2xl font-extrabold text-ink">{value}</div>
      {delta && <div className={`text-xs ${deltaColors[deltaTone]}`}>{delta}</div>}
    </Card>
  );
}

export function Spinner({ className = '' }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-slate-200 border-t-teal-700 w-5 h-5 ${className}`}
    />
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
      {message}
    </div>
  );
}

export function EmptyState({ message }) {
  return (
    <div className="text-center text-sm text-slate-400 py-12">{message}</div>
  );
}

export function Th({ children, align = 'left' }) {
  const alignClass = align === 'right' ? 'text-right' : 'text-left';
  return <th className={`${alignClass} px-5 py-2.5 text-xs font-bold text-slate-500`}>{children}</th>;
}

export function Td({ children, align = 'left', className = '' }) {
  const alignClass = align === 'right' ? 'text-right' : 'text-left';
  return <td className={`${alignClass} px-5 py-3.5 text-[13.5px] ${className}`}>{children}</td>;
}
