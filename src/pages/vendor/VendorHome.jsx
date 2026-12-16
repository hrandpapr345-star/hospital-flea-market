import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PartyPopper, Clock3, CircleAlert, CalendarDays } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Card, Badge, Button, ErrorBanner, Spinner } from '../../components/ui.jsx';
import { VendorApi, EventApi, RequestApi, PaymentApi, AllocationApi } from '../../api/client.js';

const STATUS_TONE = { Active: 'success', Inactive: 'neutral', Suspended: 'danger' };
const STATUS_LABEL_TH = { Active: 'ใช้งานได้ปกติ', Inactive: 'ไม่ได้ใช้งาน', Suspended: 'ถูกระงับสิทธิ์' };
const PAYMENT_TONE = { Paid: 'success', Pending: 'warning', SlipSubmitted: 'warning', Overdue: 'danger' };
const PAYMENT_LABEL_TH = {
  Paid: 'ชำระเงินแล้ว',
  Pending: 'ยังไม่ได้ชำระ',
  SlipSubmitted: 'ส่งสลิปแล้ว รอตรวจสอบ',
  Overdue: 'เลยกำหนดชำระ',
};

/** ดึงเหตุผลการปฏิเสธออกจากช่อง Notes ที่ backend ต่อท้ายไว้แบบ "...| ปฏิเสธ: <เหตุผล>" */
function rejectReasonFrom(notes) {
  if (!notes) return '';
  const m = String(notes).match(/ปฏิเสธ:\s*(.*)$/);
  return m ? m[1].trim() : '';
}

/** เลขล็อคที่เก็บในระบบเป็น StallID ดิบ เช่น "STALL-F-020" - ตัดคำนำหน้าออกให้เหลือ "F-020" อ่านง่ายขึ้น */
function prettyStallCode(stallNumberId) {
  if (!stallNumberId) return '';
  return String(stallNumberId).replace(/^STALL-/, '');
}

export default function VendorHome() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [openEvent, setOpenEvent] = useState(null);
  const [myAllocation, setMyAllocation] = useState(null);
  const [myPayment, setMyPayment] = useState(null);
  const [myRequest, setMyRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const v = await VendorApi.getById(user.vendorId);
      setVendor(v.vendor);

      const eventsRes = await EventApi.list(true);
      const current = eventsRes.items?.[0] || null;
      setOpenEvent(current);

      if (current) {
        const [allocRes, payRes, reqRes] = await Promise.all([
          AllocationApi.listForEvent(current.EventID),
          PaymentApi.list({ vendorId: user.vendorId, eventId: current.EventID }),
          RequestApi.list(current.EventID, null, user.vendorId),
        ]);
        const mine = (allocRes.items || []).find((a) => a.VendorID === user.vendorId && a.Status !== 'Forfeited');
        setMyAllocation(mine || null);
        setMyPayment((payRes.items || [])[0] || null);

        // คำขอล่าสุดของร้านนี้ในงวดนี้ (เรียงตามเวลาที่ยื่น เผื่อเคยถูกปฏิเสธแล้วยื่นใหม่)
        const myReqs = (reqRes.items || [])
          .slice()
          .sort((a, b) => new Date(b.SubmittedAt) - new Date(a.SubmittedAt));
        setMyRequest(myReqs[0] || null);
      } else {
        setMyRequest(null);
      }
    } catch (err) {
      setError(err.message || 'โหลดข้อมูลไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [user.vendorId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleRequestJoin() {
    if (!openEvent) return;
    const lots = window.prompt('ต้องการกี่ล็อค? (ค่าเริ่มต้น 1)', '1');
    if (lots === null) return;
    setBusy(true);
    setError('');
    try {
      const res = await RequestApi.submit(openEvent.EventID, vendor.CategoryGroup, Number(lots) || 1, '');
      if (res.ok === false) {
        setError(res.message || 'ส่งคำขอไม่สำเร็จ');
      } else {
        // โหลดใหม่เพื่อให้การ์ด "ส่งคำขอแล้ว กำลังรอการพิจารณา" ขึ้นมาแทนปุ่มทันที
        await load();
      }
    } catch (err) {
      setError(err.message || 'ส่งคำขอไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  }

  async function handleUploadSlip(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !myPayment) return;
    setBusy(true);
    setError('');
    try {
      const fileData = await fileToBase64(file);
      await PaymentApi.uploadSlip(myPayment.PaymentID, fileData, file.name, file.type);
      window.alert('อัปโหลดสลิปเรียบร้อยแล้ว รอการตรวจสอบ');
      load();
    } catch (err) {
      setError(err.message || 'อัปโหลดสลิปไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <h1 className="m-0 text-2xl font-extrabold text-ink">
        สวัสดี คุณ{vendor?.FullName || ''} 👋
      </h1>

      <ErrorBanner message={error} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-6 flex flex-col gap-3">
          <div className="text-base font-bold text-slate-500">สถานะร้านค้า</div>
          <div className="flex items-center gap-2">
            <Badge tone={STATUS_TONE[vendor?.VendorStatus] || 'neutral'}>
              {STATUS_LABEL_TH[vendor?.VendorStatus] || vendor?.VendorStatus}
            </Badge>
          </div>
          <div className="text-sm text-slate-400">
            รหัสร้านค้า: {vendor?.VendorID} &middot; หมวด{vendor?.CategoryGroup}
          </div>
        </Card>

        <Card className="p-6 flex flex-col gap-3">
          <div className="text-base font-bold text-slate-500">ล็อคที่ได้รับงวดนี้</div>
          <div className="text-4xl font-extrabold text-ink">
            {myAllocation ? prettyStallCode(myAllocation.StallNumberID) : 'ยังไม่มี'}
          </div>
          <div className="text-sm text-slate-400">
            {openEvent ? `งวด ${openEvent.Month}/${openEvent.Year}` : 'ยังไม่มีงวดเปิดอยู่'}
          </div>
        </Card>
      </div>

      {myAllocation ? (
        <Card className="p-6 flex items-center gap-4 border-[1.5px] border-teal-200 bg-teal-50/60">
          <div className="w-12 h-12 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
            <PartyPopper size={22} strokeWidth={2.25} />
          </div>
          <div>
            <div className="text-lg font-bold text-teal-900">ได้รับสิทธิ์ลงขายแล้ว!</div>
            <div className="text-sm text-teal-700/80 mt-0.5">
              งวด {openEvent?.Month}/{openEvent?.Year} — จัดล็อคให้ที่ {prettyStallCode(myAllocation.StallNumberID)}
            </div>
          </div>
        </Card>
      ) : myRequest?.Status === 'Pending' ? (
        <Card className="p-6 flex items-center gap-4 border-[1.5px] border-amber-200 bg-amber-50/60">
          <div className="w-12 h-12 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
            <Clock3 size={22} strokeWidth={2.25} />
          </div>
          <div>
            <div className="text-lg font-bold text-amber-900">ส่งคำขอแล้ว กำลังรอการพิจารณา</div>
            <div className="text-sm text-amber-700/80 mt-0.5">
              คณะกรรมการตลาดนัดโรงพยาบาลจะจัดเลขล็อคให้ กรุณาเข้ามาเช็คหน้านี้อีกครั้งภายหลัง
            </div>
          </div>
        </Card>
      ) : myRequest?.Status === 'Rejected' ? (
        <Card className="p-6 flex flex-col gap-4 border-[1.5px] border-rose-200 bg-rose-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
              <CircleAlert size={22} strokeWidth={2.25} />
            </div>
            <div>
              <div className="text-lg font-bold text-rose-900">คำขอยังไม่ได้รับอนุมัติในงวดนี้</div>
              {rejectReasonFrom(myRequest.Notes) && (
                <div className="text-sm text-rose-700/80 mt-0.5">
                  เหตุผล: {rejectReasonFrom(myRequest.Notes)}
                </div>
              )}
            </div>
          </div>
          {openEvent && (
            <Button onClick={handleRequestJoin} disabled={busy} className="w-full h-12">
              {busy ? <Spinner /> : 'ส่งคำขออีกครั้ง'}
            </Button>
          )}
        </Card>
      ) : openEvent ? (
        <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
              <CalendarDays size={22} strokeWidth={2.25} />
            </div>
            <div>
              <div className="text-lg font-bold text-ink">
                งวด {openEvent.Month}/{openEvent.Year}
              </div>
              <div className="text-sm text-slate-400 mt-1">
                เปิดรับคำขอถึงวันที่{' '}
                {openEvent.RequestCloseDate
                  ? new Date(openEvent.RequestCloseDate).toLocaleDateString('th-TH')
                  : '-'}
              </div>
            </div>
          </div>
          <Button onClick={handleRequestJoin} disabled={busy} className="h-14 w-full sm:w-auto text-lg px-8">
            {busy ? <Spinner /> : 'ขอเข้าร่วมงาน'}
          </Button>
        </Card>
      ) : null}

      {myPayment && (
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-lg font-bold text-ink">
              การชำระเงิน &middot; งวด {openEvent?.Month}/{openEvent?.Year}
            </div>
            <Badge tone={PAYMENT_TONE[myPayment.Status] || 'neutral'}>
              {PAYMENT_LABEL_TH[myPayment.Status] || myPayment.Status}
            </Badge>
          </div>
          <div className="flex items-center justify-between px-5 py-4 bg-slate-50 rounded-2xl">
            <div>
              <div className="text-base font-semibold text-ink">
                ค่าเช่าล็อค {prettyStallCode(myAllocation?.StallNumberID)}
              </div>
              <div className="text-sm text-slate-400 mt-1">
                ครบกำหนดชำระ{' '}
                {myPayment.DueDate ? new Date(myPayment.DueDate).toLocaleDateString('th-TH') : '-'}
              </div>
            </div>
            <div className="text-2xl font-extrabold text-ink">
              ฿{Number(myPayment.AmountDue).toLocaleString()}
            </div>
          </div>
          {(myPayment.Status === 'Pending' || myPayment.Status === 'Overdue') && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                capture="environment"
                className="hidden"
                onChange={handleUploadSlip}
              />
              <Button
                variant="outline"
                className="w-full h-14 text-lg"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
              >
                {busy ? <Spinner /> : '📷 ถ่ายรูป หรือแนบรูปสลิปโอนเงิน'}
              </Button>
            </>
          )}
        </Card>
      )}

      <Card className="p-5 flex flex-col items-center text-center gap-1 bg-slate-50">
        <div className="text-base text-slate-500">มีปัญหาในการใช้งาน หรือไม่เข้าใจขั้นตอนไหน?</div>
        <a href="tel:038320200,23400" className="text-lg font-bold text-teal-700">
          โทร 0 3832 0200 ต่อ 23400, 23417, 23472, 23455
        </a>
        <div className="text-xs text-slate-400">คณะกรรมการตลาดนัดโรงพยาบาลสมเด็จพระบรมราชเทวี ณ ศรีราชา</div>
      </Card>
    </>
  );
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      // ตัดส่วน "data:xxx;base64," ออก เหลือแค่ตัว base64 ล้วน
      const base64 = typeof result === 'string' ? result.split(',')[1] : '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
