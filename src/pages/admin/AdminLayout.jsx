import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  LayoutGrid,
  ClipboardList,
  CalendarCheck,
  Grid3x3,
  ReceiptText,
  Store,
  BarChart3,
  LogOut,
  CalendarRange,
} from 'lucide-react';

const NAV = [
  { to: '/admin', label: 'ภาพรวม', end: true, icon: LayoutGrid },
  { to: '/admin/applications', label: 'ใบสมัครร้านค้า', icon: ClipboardList },
  { to: '/admin/events', label: 'งวดตลาดนัด', icon: CalendarRange },
  { to: '/admin/requests', label: 'คำขอเข้าร่วมงาน', icon: CalendarCheck },
  { to: '/admin/allocations', label: 'จัดเลขล็อค', icon: Grid3x3 },
  { to: '/admin/payments', label: 'ตรวจสลิป', icon: ReceiptText },
  { to: '/admin/vendors', label: 'ร้านค้า', icon: Store },
  { to: '/admin/reports', label: 'รายงาน', icon: BarChart3 },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen w-full flex bg-surface">
      {/* Sidebar */}
      <div className="w-[240px] shrink-0 bg-panel flex flex-col py-6">
        <div className="flex items-center gap-2.5 px-5 pb-6 border-b border-panelBorder">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-teal-800 flex items-center justify-center shrink-0 shadow-lg shadow-black/20">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M11 4H13V11H20V13H13V20H11V13H4V11H11V4Z" fill="#F2F8F6" />
            </svg>
          </div>
          <div className="text-surface text-[14.5px] font-bold leading-tight tracking-tight">
            ตลาดนัด
            <br />
            โรงพยาบาล
          </div>
        </div>
        <nav className="flex flex-col gap-0.5 px-3 py-4 flex-1 overflow-y-auto">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold no-underline transition-colors ${
                    isActive
                      ? 'bg-teal-700 text-surface shadow-sm shadow-black/10'
                      : 'text-slate-400 hover:bg-panelBorder/60 hover:text-slate-200'
                  }`
                }
              >
                <Icon size={16.5} strokeWidth={2.25} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="px-3 pt-4 mx-3 border-t border-panelBorder flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2D4A44] to-[#1B3330] text-surface text-xs font-bold flex items-center justify-center shrink-0">
            {(user?.fullName || 'กต').slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12.5px] text-slate-300 truncate font-medium">{user?.fullName || 'คณะกรรมการตลาดนัด'}</div>
          </div>
          <button
            onClick={logout}
            title="ออกจากระบบ"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-surface hover:bg-panelBorder/60 bg-transparent border-none transition-colors"
          >
            <LogOut size={14.5} strokeWidth={2.25} />
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Outlet />
      </div>
    </div>
  );
}
