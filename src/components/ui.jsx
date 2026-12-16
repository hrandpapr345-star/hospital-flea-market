import React from 'react';
import { X, Inbox } from 'lucide-react';

/**
 * 15ธค69 (ปรับดีไซน์): เพิ่มเงา/ความลึกให้การ์ด, เพิ่ม Modal/Input/Select/Label สำหรับฟอร์มที่ต้องใช้หลายหน้า
 * (เช่นหน้าจัดการงวดตลาดนัดใหม่), เพิ่มไอคอนในจุดที่ช่วยให้สแกนหน้าจอได้เร็วขึ้น ทุกคอมโพเนนต์เดิมยังใช้ได้
 * เหมือนเดิม (backward compatible) ไม่กระทบหน้าที่มีอยู่แล้ว
 */

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_2px_rgba(15,36,32,0.04),0_8px_24px_-12px_rgba(15,36,32,0.08)] ${className}`}>
      {children}
    </div>
  );
}

export function Button({ children, variant = 'primary', icon: Icon, className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-1.5 rounded-xl font-bold text-sm px-4 py-2.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';
  const variants = {
    primary: 'bg-teal-700 text-white shadow-sm shadow-teal-900/10 hover:bg-teal-800',
    outline: 'bg-white border-[1.5px] border-teal-700 text-teal-700 hover:bg-teal-50',
    danger: 'bg-white border-[1.5px] border-red-200 text-red-700 hover:bg-red-50',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100',
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {Icon && <Icon size={16} strokeWidth={2.5} />}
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
    info: 'bg-sky-50 text-sky-700',
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${tones[tone]}`}>
      {children}
    </span>
  );
}

const STAT_ICON_TONE = {
  neutral: 'bg-slate-100 text-slate-500',
  success: 'bg-teal-50 text-teal-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
};

export function StatCard({ label, value, delta, deltaTone = 'neutral', icon: Icon }) {
  const deltaColors = {
    neutral: 'text-slate-500',
    success: 'text-teal-700',
    warning: 'text-amber-700',
    danger: 'text-red-700',
  };
  return (
    <Card className="p-5 flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold text-slate-500">{label}</div>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${STAT_ICON_TONE[deltaTone]}`}>
            <Icon size={16} strokeWidth={2.25} />
          </div>
        )}
      </div>
      <div className="text-[26px] font-extrabold text-ink leading-none">{value}</div>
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
    <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
      {message}
    </div>
  );
}

export function EmptyState({ message, icon: Icon = Inbox }) {
  return (
    <div className="text-center text-sm text-slate-400 py-16 flex flex-col items-center gap-3">
      <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-300">
        <Icon size={20} strokeWidth={2} />
      </div>
      {message}
    </div>
  );
}

export function Th({ children, align = 'left' }) {
  const alignClass = align === 'right' ? 'text-right' : 'text-left';
  return <th className={`${alignClass} px-5 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-wide`}>{children}</th>;
}

export function Td({ children, align = 'left', className = '' }) {
  const alignClass = align === 'right' ? 'text-right' : 'text-left';
  return <td className={`${alignClass} px-5 py-3.5 text-[13.5px] ${className}`}>{children}</td>;
}

export function Label({ children, required }) {
  return (
    <label className="block text-[13px] font-semibold text-slate-600 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px] text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 transition-colors ${className}`}
      {...props}
    />
  );
}

export function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px] text-ink bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 transition-colors ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <h2 className="text-[15px] font-bold text-ink m-0">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 bg-transparent border-none"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4 overflow-y-auto">{children}</div>
        {footer && <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">{footer}</div>}
      </div>
    </div>
  );
}
