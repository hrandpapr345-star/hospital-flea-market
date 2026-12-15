import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function VendorLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen w-full">
      <div className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[11px] bg-teal-700 flex items-center justify-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M11 4H13V11H20V13H13V20H11V13H4V11H11V4Z" fill="#F2F8F6" />
            </svg>
          </div>
          <div className="text-lg font-bold text-ink leading-tight">ร้านค้าของฉัน</div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-700 text-sm font-bold flex items-center justify-center">
              {(user?.fullName || 'ร้านค้า').slice(0, 2)}
            </div>
            <div className="text-base text-slate-600 font-semibold">{user?.fullName}</div>
          </div>
          <button
            onClick={logout}
            className="text-base font-semibold text-slate-500 hover:text-ink bg-transparent border-none underline"
          >
            ออกจากระบบ
          </button>
        </div>
      </div>
      <div className="max-w-[1040px] mx-auto p-5 sm:p-7 flex flex-col gap-5">
        <Outlet />
      </div>
    </div>
  );
}
