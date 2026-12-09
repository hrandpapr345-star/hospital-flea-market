import React, { useEffect, useState, useCallback } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { Button, Badge, ErrorBanner, Spinner, EmptyState, Th, Td } from '../../components/ui.jsx';
import { EventApi, RequestApi, AllocationApi } from '../../api/client.js';

export default function AdminRequests() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    EventApi.list(true)
      .then((res) => {
        const list = res.items || [];
        setEvents(list);
        if (list.length) setEventId(list[0].EventID);
      })
      .catch((err) => setError(err.message || 'โหลดงวดตลาดนัดไม่สำเร็จ'));
  }, []);

  const load = useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    setError('');
    try {
      const res = await RequestApi.list(eventId, 'Pending');
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'โหลดคำขอไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAutoAssign(requestId) {
    setBusyId(requestId);
    setError('');
    try {
      await AllocationApi.autoAssign(requestId);
      setItems((prev) => prev.filter((r) => r.RequestID !== requestId));
    } catch (err) {
      setError(err.message || 'จัดล็อคอัตโนมัติไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(requestId) {
    const reason = window.prompt('เหตุผลที่ปฏิเสธคำขอนี้:');
    if (reason === null) return;
    setBusyId(requestId);
    setError('');
    try {
      await RequestApi.reject(requestId, reason);
      setItems((prev) => prev.filter((r) => r.RequestID !== requestId));
    } catch (err) {
      setError(err.message || 'ปฏิเสธคำขอไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="คำขอเข้าร่วมงาน"
        actions={
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="text-[13px] border border-slate-200 rounded-lg px-3 py-1.5"
          >
            {events.map((ev) => (
              <option key={ev.EventID} value={ev.EventID}>
                งวด {ev.Month}/{ev.Year}
              </option>
            ))}
          </select>
        }
      />
      <div className="flex-1 overflow-auto p-7 flex flex-col gap-4">
        <ErrorBanner message={error} />
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : items.length === 0 ? (
          <EmptyState message="ไม่มีคำขอที่รอพิจารณาในงวดนี้" />
        ) : (
          <div className="bg-white border border-slate-200 rounded-[14px] overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <Th>รหัสร้านค้า</Th>
                  <Th>หมวด</Th>
                  <Th>จำนวนล็อคที่ขอ</Th>
                  <Th>หมายเหตุ</Th>
                  <Th align="right">การดำเนินการ</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((req) => (
                  <tr key={req.RequestID} className="border-t border-slate-100">
                    <Td className="font-semibold text-ink">{req.VendorID}</Td>
                    <Td>
                      <Badge>{req.Category}</Badge>
                    </Td>
                    <Td>{req.LotsRequested}</Td>
                    <Td className="text-slate-500">{req.Notes || '-'}</Td>
                    <Td align="right">
                      <div className="flex gap-2 justify-end">
                        <Button onClick={() => handleAutoAssign(req.RequestID)} disabled={busyId === req.RequestID}>
                          {busyId === req.RequestID ? <Spinner /> : 'จัดล็อคอัตโนมัติ'}
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleReject(req.RequestID)}
                          disabled={busyId === req.RequestID}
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
