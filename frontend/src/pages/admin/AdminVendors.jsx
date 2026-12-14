import React, { useEffect, useState, useCallback } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { Badge, ErrorBanner, Spinner, EmptyState, Th, Td } from '../../components/ui.jsx';
import { VendorApi } from '../../api/client.js';

const STATUS_TONE = {
  Active: 'success',
  Inactive: 'neutral',
  Suspended: 'danger',
};

export default function AdminVendors() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await VendorApi.list({});
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'โหลดรายชื่อร้านค้าไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter((v) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (v.FullName || '').toLowerCase().includes(q) ||
      (v.Phone || '').includes(q) ||
      (v.VendorID || '').toLowerCase().includes(q)
    );
  });

  return (
    <>
      <PageHeader
        title="ร้านค้าทั้งหมด"
        subtitle={`${items.length.toLocaleString()} ร้าน`}
        actions={
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อร้าน, เบอร์โทร, รหัสร้านค้า"
            className="text-[13px] border border-slate-200 rounded-lg px-3 py-1.5 w-64"
          />
        }
      />
      <div className="flex-1 overflow-auto p-7 flex flex-col gap-4">
        <ErrorBanner message={error} />
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState message="ไม่พบร้านค้าที่ตรงกับคำค้นหา" />
        ) : (
          <div className="bg-white border border-slate-200 rounded-[14px] overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <Th>รหัส</Th>
                  <Th>ชื่อร้านค้า</Th>
                  <Th>หมวด</Th>
                  <Th>เบอร์โทร</Th>
                  <Th>สถานะ</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 200).map((v) => (
                  <tr key={v.VendorID} className="border-t border-slate-100">
                    <Td className="text-slate-400">{v.VendorID}</Td>
                    <Td className="font-semibold text-ink">{v.FullName}</Td>
                    <Td>{v.CategoryGroup}</Td>
                    <Td>{v.Phone}</Td>
                    <Td>
                      <Badge tone={STATUS_TONE[v.VendorStatus] || 'neutral'}>{v.VendorStatus}</Badge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length > 200 && (
              <div className="text-center text-xs text-slate-400 py-3 border-t border-slate-100">
                แสดง 200 รายการแรกจากทั้งหมด {filtered.length.toLocaleString()} รายการ — ใช้ช่องค้นหาเพื่อกรองผลลัพธ์
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
