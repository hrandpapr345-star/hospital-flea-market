import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const NAV = [
  { to: '/admin', label: 'ภาพรวม', end: true },
  { to: '/admin/applications', label: 'ใบสมัครร้านค้า' },
  { to: '/admin/requests', label: 'คำขอเข้าร่วมงาน' },
  { to: '/admin/allocations', label: 'จัดเลขล็อค' },
  { to: '/admin/payments', label: 'ตรวจสลิป' },
  { to: '/admin/vendors', label: 'ร้านค้า' },
  { to: '/admin/reports', label: 'รายงาน' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen w-full flex">
      {/* Sidebar */}
      <div className="w-[232px] shrink-0 bg-panel flex flex-col py-6">
        <div className="flex items-center gap-2.5 px-5 pb-6 border-b border-panelBorder">
          <div className="w-8 h-8 rounded-[9px] bg-teal-700 flex items-center justify-center shrink-0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M11 4H13V11H20V13H13V20H11V13H4V11H11V4Z" fill="#F2F8F6" />
            </svg>
          </div>
          <div className="text-surface text-sm font-bold leading-tight">
            ตลาดนัด
            <br />
            โรงพยาบาล
          </div>
        </div>
        <nav className="flex flex-col gap-0.5 px-3 py-4 flex-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-[9px] text-[13.5px] font-semibold no-underline transition-colors ${
                  isActive ? 'bg-teal-700 text-surface' : 'text-slate-400 hover:bg-panelBorder/60'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-5 pt-4 mx-3 border-t border-panelBorder flex items-center gap-2.5">
          <div className="w-[30px] h-[30px] rounded-full bg-[#2D4A44] text-surface text-xs font-bold flex items-center justify-center">
            {(user?.fullName || 'HR').slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12.5px] text-slate-300 truncate">{user?.fullName || 'ฝ่ายทรัพยากรบุคคล'}</div>
          </div>
          <button
            onClick={logout}
            title="ออกจากระบบ"
            className="text-slate-400 hover:text-surface bg-transparent border-none text-xs"
          >
            ออก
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
