import React from 'react';

/**
 * 16ธค69: เพิ่มใหม่ - ผังล็อคแบบ "จองตั๋วหนัง" ตามผังจริงของตลาดนัด (ผู้ใช้ส่งภาพผังมาให้)
 * โซนของกิน: เลขล็อค 1-72 เรียงแบบงูเลื้อย 2 แถว (แถวบน 37-72, แถวล่าง 36-1)
 * โซนของใช้: เลขล็อค 1-35 แถวเดียว
 * ล็อคที่มีร้านอยู่ขึ้นชื่อร้าน (เหมือนที่นั่งที่มีคนจองแล้วในโรงหนัง), ล็อคว่างกดเลือกได้
 */

const FOOD_COLS = 36;
const GOODS_TOTAL = 35;

function codeFor(prefix, n) {
  return prefix + '-' + String(n).padStart(3, '0');
}

function buildFoodRows(stalls) {
  const byCode = {};
  stalls.forEach((s) => {
    byCode[s.StallCode] = s;
  });
  const topRow = [];
  const bottomRow = [];
  for (let col = 0; col < FOOD_COLS; col++) {
    topRow.push(byCode[codeFor('F', 37 + col)] || null);
    bottomRow.push(byCode[codeFor('F', FOOD_COLS - col)] || null);
  }
  return [topRow, bottomRow];
}

function buildGoodsRows(stalls) {
  const byCode = {};
  stalls.forEach((s) => {
    byCode[s.StallCode] = s;
  });
  const row = [];
  for (let n = 1; n <= GOODS_TOTAL; n++) {
    row.push(byCode[codeFor('G', n)] || null);
  }
  return [row];
}

function numberLabel(code) {
  if (!code) return '';
  const n = code.split('-')[1];
  return String(Number(n));
}

export default function StallMap({ zoneType, stalls, onStallClick }) {
  const rows = zoneType === 'Goods' ? buildGoodsRows(stalls) : buildFoodRows(stalls);

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto pb-2">
        <div className="flex flex-col gap-1.5 w-max mx-auto">
          {rows.map((row, ri) => (
            <div key={ri} className="flex gap-1.5">
              {row.map((s, ci) => {
                if (!s) return <div key={ci} className="w-11 h-11 shrink-0" />;
                const occupied = s.Occupied;
                const tone = !occupied
                  ? 'bg-slate-50 text-slate-400 border border-dashed border-slate-300 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700'
                  : s.Status === 'Replacement'
                  ? 'bg-amber-500 text-white border border-amber-500 hover:bg-amber-600'
                  : 'bg-teal-700 text-white border border-teal-700 hover:bg-teal-800';
                return (
                  <button
                    key={s.StallID}
                    onClick={() => onStallClick(s)}
                    title={occupied ? `${s.StallCode} — ${s.VendorName || s.VendorID}` : `${s.StallCode} — ว่าง`}
                    className={`w-11 h-11 shrink-0 rounded-lg text-[10.5px] font-bold flex flex-col items-center justify-center leading-tight transition-transform hover:scale-[1.07] hover:z-10 relative ${tone}`}
                  >
                    <span>{numberLabel(s.StallCode)}</span>
                    {occupied && (
                      <span className="text-[7.5px] font-semibold truncate w-full px-0.5 opacity-90">
                        {(s.VendorName || s.VendorID || '').split(' ')[0]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 justify-center text-xs text-slate-500 pt-1 pb-1">
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-teal-700 inline-block" /> มีร้านลงแล้ว
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-amber-500 inline-block" /> ร้านทดแทน
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-slate-50 border border-dashed border-slate-300 inline-block" /> ว่าง
          (คลิกเพื่อจัดร้านลง)
        </span>
      </div>
    </div>
  );
}
