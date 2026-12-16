import React, { useEffect, useState, useCallback, useRef } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { Card, Badge, Button, ErrorBanner, Spinner, Modal, Input, Select } from '../../components/ui.jsx';
import StallMap from '../../components/StallMap.jsx';
import { EventApi, AllocationApi, RequestApi } from '../../api/client.js';
import { UtensilsCrossed, Shirt, ImageDown } from 'lucide-react';

const ZONE_LABEL_TH = { Food: 'โซนอาหาร', Goods: 'โซนของใช้' };

const ZONE_TO_CATEGORY = { Food: 'CAT-FOOD', Goods: 'CAT-GOODS' };

export default function AdminAllocations() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [zoneType, setZoneType] = useState('Food');
  const [stalls, setStalls] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [pickStall, setPickStall] = useState(null); // ล็อคว่างที่กำลังจะจัดร้านลง
  const [replaceVendorId, setReplaceVendorId] = useState('');
  const [infoStall, setInfoStall] = useState(null); // ล็อคที่มีร้านอยู่แล้ว กดดูรายละเอียด
  const [exporting, setExporting] = useState(false);
  const mapCaptureRef = useRef(null);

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
      const [mapRes, reqRes] = await Promise.all([
        AllocationApi.stallMap(eventId, zoneType),
        RequestApi.list(eventId, 'Pending'),
      ]);
      setStalls(mapRes.items || []);
      const category = ZONE_TO_CATEGORY[zoneType];
      setPendingRequests((reqRes.items || []).filter((r) => r.Category === category));
    } catch (err) {
      setError(err.message || 'โหลดผังล็อคไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [eventId, zoneType]);

  useEffect(() => {
    load();
  }, [load]);

  function handleStallClick(stall) {
    setError('');
    if (stall.Occupied) {
      setInfoStall(stall);
    } else {
      setReplaceVendorId('');
      setPickStall(stall);
    }
  }

  async function handleAssignFromQueue(requestId) {
    if (!pickStall) return;
    setBusy(true);
    setError('');
    try {
      await AllocationApi.approveAndAssign(requestId, pickStall.StallID);
      setPickStall(null);
      await load();
    } catch (err) {
      setError(err.message || 'จัดล็อคไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  }

  async function handleReplaceDirect() {
    if (!pickStall || !pickStall.ForfeitedAllocationID || !replaceVendorId.trim()) return;
    setBusy(true);
    setError('');
    try {
      await AllocationApi.replaceVendor(pickStall.ForfeitedAllocationID, replaceVendorId.trim());
      setPickStall(null);
      await load();
    } catch (err) {
      setError(err.message || 'ลงร้านทดแทนไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  }

  async function handleForfeit() {
    if (!infoStall) return;
    const reason = window.prompt('เหตุผลที่ริบสิทธิ์ล็อคนี้:');
    if (reason === null) return;
    setBusy(true);
    setError('');
    try {
      await AllocationApi.forfeit(infoStall.AllocationID, reason);
      setInfoStall(null);
      await load();
    } catch (err) {
      setError(err.message || 'ริบสิทธิ์ไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  }

  const occupiedCount = stalls.filter((s) => s.Occupied).length;
  const selectedEvent = events.find((ev) => ev.EventID === eventId);

  async function handleExportImage() {
    if (!mapCaptureRef.current) return;
    setExporting(true);
    setError('');
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(mapCaptureRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
      });
      const link = document.createElement('a');
      const periodLabel = selectedEvent ? `${selectedEvent.Month}${selectedEvent.Year}` : '';
      link.download = `ผังล็อค_${ZONE_LABEL_TH[zoneType]}_งวด${periodLabel}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      setError('บันทึกรูปผังล็อคไม่สำเร็จ ลองใหม่อีกครั้ง');
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="จัดเลขล็อค"
        subtitle="คลิกล็อคว่างเพื่อจัดร้านค้าลง เหมือนเลือกที่นั่งจองตั๋วหนัง"
        actions={
          <Select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="w-auto"
          >
            {events.map((ev) => (
              <option key={ev.EventID} value={ev.EventID}>
                งวด {ev.Month}/{ev.Year}
              </option>
            ))}
          </Select>
        }
      />
      <div className="flex-1 overflow-auto p-7 flex flex-col gap-5">
        <ErrorBanner message={error} />

        <div className="flex items-center gap-2">
          <Button
            variant={zoneType === 'Food' ? 'primary' : 'outline'}
            icon={UtensilsCrossed}
            onClick={() => setZoneType('Food')}
          >
            โซนอาหาร (72 ล็อค)
          </Button>
          <Button
            variant={zoneType === 'Goods' ? 'primary' : 'outline'}
            icon={Shirt}
            onClick={() => setZoneType('Goods')}
          >
            โซนของใช้ (35 ล็อค)
          </Button>
          <div className="ml-auto text-xs text-slate-400">
            มีร้านลงแล้ว {occupiedCount} / {stalls.length} ล็อค · คำขอรออยู่ {pendingRequests.length} รายการ
          </div>
          <Button
            variant="outline"
            icon={ImageDown}
            onClick={handleExportImage}
            disabled={exporting || loading || stalls.length === 0}
          >
            {exporting ? <Spinner className="w-4 h-4" /> : 'บันทึกรูปผังล็อค'}
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : (
          <Card className="p-6">
            {/* div (ไม่ใช่ Card) เพราะ html2canvas ต้องการ ref ของ DOM node ตรงๆ และอยากให้พื้นหลังรูปที่เซฟออกไปเป็นสีขาวล้วน */}
            <div ref={mapCaptureRef} className="bg-white">
              <div className="mb-5 text-center">
                <div className="text-base font-bold text-ink">
                  ผังจัดล็อคตลาดนัด {selectedEvent ? `งวด ${selectedEvent.Month}/${selectedEvent.Year}` : ''}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {ZONE_LABEL_TH[zoneType]} · ข้อมูล ณ วันที่{' '}
                  {new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
              <StallMap zoneType={zoneType} stalls={stalls} onStallClick={handleStallClick} />
            </div>
          </Card>
        )}
      </div>

      {pickStall && (
        <Modal title={`จัดร้านลงล็อค ${pickStall.StallCode}`} onClose={() => setPickStall(null)}>
          <div className="flex flex-col gap-4">
            <div>
              <div className="text-[13px] font-semibold text-slate-600 mb-2">เลือกจากคำขอที่รออยู่</div>
              {pendingRequests.length === 0 ? (
                <div className="text-[13px] text-slate-400 bg-slate-50 rounded-lg px-3.5 py-3">
                  ไม่มีคำขอที่รออยู่ในโซนนี้ตอนนี้
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {pendingRequests.map((r) => (
                    <button
                      key={r.RequestID}
                      onClick={() => handleAssignFromQueue(r.RequestID)}
                      disabled={busy}
                      className="flex items-center justify-between text-left bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 hover:border-teal-600 hover:bg-teal-50/40 transition-colors disabled:opacity-50"
                    >
                      <div>
                        <div className="text-[13.5px] font-bold text-ink">{r.VendorID}</div>
                        {r.Notes && <div className="text-xs text-slate-400">{r.Notes}</div>}
                      </div>
                      <span className="text-xs font-semibold text-teal-700">
                        {busy ? <Spinner className="w-4 h-4" /> : 'เลือกร้านนี้ →'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {pickStall.ForfeitedAllocationID && (
              <div className="border-t border-slate-100 pt-4">
                <div className="text-[13px] font-semibold text-slate-600 mb-2">
                  หรือลงร้านทดแทน (ล็อคนี้เคยถูกริบสิทธิ์มาก่อน)
                </div>
                <div className="flex gap-2">
                  <Input
                    value={replaceVendorId}
                    onChange={(e) => setReplaceVendorId(e.target.value)}
                    placeholder="รหัสร้านค้า (VendorID)"
                  />
                  <Button onClick={handleReplaceDirect} disabled={busy || !replaceVendorId.trim()}>
                    {busy ? <Spinner className="w-4 h-4 border-white/40 border-t-white" /> : 'ยืนยัน'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {infoStall && (
        <Modal title={`ล็อค ${infoStall.StallCode}`} onClose={() => setInfoStall(null)}>
          <div className="flex flex-col gap-3">
            <div>
              <div className="text-xs text-slate-400">ร้านค้า</div>
              <div className="text-[15px] font-bold text-ink">{infoStall.VendorName || infoStall.VendorID}</div>
              <div className="text-xs text-slate-400">{infoStall.VendorID}</div>
            </div>
            <div>
              <Badge tone={infoStall.Status === 'Replacement' ? 'warning' : 'success'}>
                {infoStall.Status === 'Replacement' ? 'ร้านทดแทน' : 'ลงล็อคอยู่'}
              </Badge>
            </div>
            {infoStall.Status === 'Active' && (
              <Button variant="danger" onClick={handleForfeit} disabled={busy} className="mt-2">
                {busy ? <Spinner className="w-4 h-4" /> : 'ริบสิทธิ์ล็อคนี้'}
              </Button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
