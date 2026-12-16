import React, { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { StatCard, ErrorBanner, Spinner } from '../../components/ui.jsx';
import { VendorApi, ApplicationApi, EventApi, ViolationApi } from '../../api/client.js';
import { Store, ClipboardList, ShieldAlert, CalendarCheck } from 'lucide-react';

export default function AdminOverview() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [vendors, pendingApps, events, suspensions] = await Promise.all([
          VendorApi.list({}),
          ApplicationApi.list({ status: 'Pending' }),
          EventApi.list(true),
          ViolationApi.listActiveSuspensions(),
        ]);
        if (cancelled) return;
        setStats({
          totalVendors: vendors.items?.length ?? 0,
          pendingApplications: pendingApps.items?.length ?? 0,
          activeSuspensions: suspensions.items?.length ?? 0,
          openEvent: events.items?.[0] || null,
        });
      } catch (err) {
        if (!cancelled) setError(err.message || 'โหลดข้อมูลภาพรวมไม่สำเร็จ');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageHeader title="ภาพรวมตลาดนัด" />
      <div className="flex-1 overflow-auto p-7 flex flex-col gap-6">
        <ErrorBanner message={error} />
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-4">
              <StatCard label="ร้านค้าทั้งหมด" value={stats.totalVendors.toLocaleString()} icon={Store} />
              <StatCard
                label="รอการอนุมัติ"
                value={stats.pendingApplications}
                delta="ใบสมัครใหม่ที่ยังไม่พิจารณา"
                deltaTone="warning"
                icon={ClipboardList}
              />
              <StatCard
                label="ถูกระงับสิทธิ์"
                value={stats.activeSuspensions}
                delta="จากการพิจารณาโทษ"
                deltaTone="danger"
                icon={ShieldAlert}
              />
              <StatCard
                label="งวดที่เปิดรับคำขอ"
                value={stats.openEvent ? `${stats.openEvent.Month}/${stats.openEvent.Year}` : '-'}
                delta={stats.openEvent ? 'เปิดรับคำขอเข้าร่วมงานอยู่' : 'ยังไม่มีงวดเปิดรับ — ไปที่เมนู "งวดตลาดนัด"'}
                deltaTone={stats.openEvent ? 'success' : 'warning'}
                icon={CalendarCheck}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}
