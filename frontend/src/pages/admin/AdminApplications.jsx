import React, { useEffect, useState, useCallback } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { Button, Badge, ErrorBanner, Spinner, EmptyState, Th, Td } from '../../components/ui.jsx';
import { ApplicationApi } from '../../api/client.js';

export default function AdminApplications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await ApplicationApi.list({ status: 'Pending' });
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'โหลดใบสมัครไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleApprove(id) {
    setBusyId(id);
    setError('');
    try {
      await ApplicationApi.approve(id);
      setItems((prev) => prev.filter((a) => a.ApplicationID !== id));
    } catch (err) {
      setError(err.message || 'อนุมัติไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id) {
    const reason = window.prompt('เหตุผลที่ปฏิเสธใบสมัครนี้:');
    if (reason === null) return;
    setBusyId(id);
    setError('');
    try {
      await ApplicationApi.reject(id, reason);
      setItems((prev) => prev.filter((a) => a.ApplicationID !== id));
    } catch (err) {
      setError(err.message || 'ปฏิเสธไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader title="ใบสมัครร้านค้าใหม่" subtitle={`${items.length} รายการรอพิจารณา`} />
      <div className="flex-1 overflow-auto p-7 flex flex-col gap-4">
        <ErrorBanner message={error} />
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : items.length === 0 ? (
          <EmptyState message="ไม่มีใบสมัครที่รอพิจารณาในขณะนี้" />
        ) : (
          <div className="bg-white border border-slate-200 rounded-[14px] overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <Th>ชื่อร้านค้า</Th>
                  <Th>หมวด</Th>
                  <Th>เบอร์โทร</Th>
                  <Th>อีเมล</Th>
                  <Th>ส่งเมื่อ</Th>
                  <Th align="right">การดำเนินการ</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((app) => (
                  <tr key={app.ApplicationID} className="border-t border-slate-100">
                    <Td className="font-semibold text-ink">{app.FullName}</Td>
                    <Td>
                      <Badge>{app.Category}</Badge>
                    </Td>
                    <Td>{app.Phone}</Td>
                    <Td className="text-slate-500">{app.Email}</Td>
                    <Td className="text-slate-400">
                      {app.SubmittedAt ? new Date(app.SubmittedAt).toLocaleDateString('th-TH') : '-'}
                    </Td>
                    <Td align="right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          onClick={() => handleApprove(app.ApplicationID)}
                          disabled={busyId === app.ApplicationID}
                        >
                          {busyId === app.ApplicationID ? <Spinner /> : 'อนุมัติ'}
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleReject(app.ApplicationID)}
                          disabled={busyId === app.ApplicationID}
                        >
                          ปฏิเสธ
                        </Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
