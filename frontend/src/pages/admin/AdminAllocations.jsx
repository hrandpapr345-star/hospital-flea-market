import React, { useEffect, useState, useCallback } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { Badge, Button, ErrorBanner, Spinner, EmptyState, Th, Td } from '../../components/ui.jsx';
import { EventApi, AllocationApi } from '../../api/client.js';

const STATUS_TONE = {
  Active: 'success',
  Forfeited: 'danger',
  Replacement: 'warning',
};

export default function AdminAllocations() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    EventApi.list(false)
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
      const res = await AllocationApi.listForEvent(eventId);
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'โหลดข้อมูลล็อคไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleForfeit(allocationId) {
    const reason = window.prompt('เหตุผลที่ริบสิทธิ์ล็อคนี้:');
    if (reason === null) return;
    setBusyId(allocationId);
    setError('');
    try {
      await AllocationApi.forfeit(allocationId, reason);
      load();
    } catch (err) {
      setError(err.message || 'ริบสิทธิ์ไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReplace(allocationId) {
    const newVendorId = window.prompt('รหัสร้านค้าที่จะลงทดแทน (VendorID):');
    if (!newVendorId) return;
    setBusyId(allocationId);
    setError('');
    try {
      await AllocationApi.replaceVendor(allocationId, newVendorId.trim());
      load();
    } catch (err) {
      setError(err.message || 'ลงร้านทดแทนไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="จัดเลขล็อค"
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
          <EmptyState message="ยังไม่มีการจัดล็อคในงวดนี้" />
        ) : (
          <div className="bg-white border border-slate-200 rounded-[14px] overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <Th>เลขล็อค</Th>
                  <Th>รหัสร้านค้า</Th>
                  <Th>สถานะ</Th>
                  <Th align="right">การดำเนินการ</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((a) => (
                  <tr key={a.AllocationID} className="border-t border-slate-100">
                    <Td className="font-semibold text-ink">{a.StallNumberID}</Td>
                    <Td>{a.VendorID}</Td>
                    <Td>
                      <Badge tone={STATUS_TONE[a.Status] || 'neutral'}>{a.Status}</Badge>
                      {a.Status === 'Replacement' && a.ReplacedVendorID && (
                        <span className="text-xs text-slate-400 ml-2">แทน {a.ReplacedVendorID}</span>
                      )}
                    </Td>
                    <Td align="right">
                      {a.Status === 'Active' && (
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="danger"
                            onClick={() => handleForfeit(a.AllocationID)}
                            disabled={busyId === a.AllocationID}
                          >
                            {busyId === a.AllocationID ? <Spinner /> : 'ริบสิทธิ์'}
                          </Button>
                        </div>
                      )}
                      {a.Status === 'Forfeited' && (
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="outline"
                            onClick={() => handleReplace(a.AllocationID)}
                            disabled={busyId === a.AllocationID}
                          >
                            {busyId === a.AllocationID ? <Spinner /> : 'ลงร้านทดแทน'}
                          </Button>
                        </div>
                      )}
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
