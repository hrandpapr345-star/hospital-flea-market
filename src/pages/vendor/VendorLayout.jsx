import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function VendorLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen w-full">
      <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-7">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[9px] bg-teal-700 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M11 4H13V11H20V13H13V20H11V13H4V11H11V4Z" fill="#F2F8F6" />
            </svg>
          </div>
          <div className="text-[14.5px] font-bold text-ink">พอร์ทัลร้านค้า</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-[30px] h-[30px] rounded-full bg-teal-50 text-teal-700 text-xs font-bold flex items-center justify-center">
              {(user?.fullName || 'ร้านค้า').slice(0, 2)}
            </div>
            <div className="text-[13px] text-slate-600 font-semibold">{user?.fullName}</div>
          </div>
          <button onClick={logout} className="text-xs text-slate-400 hover:text-ink bg-transparent border-none">
            ออกจากระบบ
          </button>
        </div>
      </div>
      <div className="max-w-[1040px] mx-auto p-7 flex flex-col gap-5">
        <Outlet />
      </div>
    </div>
  );
}
