import React, { useCallback, useEffect, useRef, useState } from 'react';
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

export default function VendorHome() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [openEvent, setOpenEvent] = useState(null);
  const [myAllocation, setMyAllocation] = useState(null);
  const [myPayment, setMyPayment] = useState(null);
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
        const [allocRes, payRes] = await Promise.all([
          AllocationApi.listForEvent(current.EventID),
          PaymentApi.list({ vendorId: user.vendorId, eventId: current.EventID }),
        ]);
        const mine = (allocRes.items || []).find((a) => a.VendorID === user.vendorId && a.Status !== 'Forfeited');
        setMyAllocation(mine || null);
        setMyPayment((payRes.items || [])[0] || null);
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
      await RequestApi.submit(openEvent.EventID, vendor.CategoryGroup, Number(lots) || 1, '');
      window.alert('ส่งคำขอเข้าร่วมงานเรียบร้อยแล้ว รอการพิจารณาจากฝ่ายทรัพยากรบุคคล');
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
            {myAllocation ? myAllocation.StallNumberID : 'ยังไม่มี'}
          </div>
          <div className="text-sm text-slate-400">
            {openEvent ? `งวด ${openEvent.Month}/${openEvent.Year}` : 'ยังไม่มีงวดเปิดอยู่'}
          </div>
        </Card>
      </div>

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
                ค่าเช่าล็อค {myAllocation?.StallNumberID || ''}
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

      {openEvent && !myAllocation && (
        <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
          <Button onClick={handleRequestJoin} disabled={busy} className="h-14 w-full sm:w-auto text-lg px-8">
            {busy ? <Spinner /> : 'ขอเข้าร่วมงาน'}
          </Button>
        </Card>
      )}

      <Card className="p-5 flex items-center justify-between gap-4 bg-slate-50">
        <div className="text-base text-slate-500">มีปัญหาในการใช้งาน หรือไม่เข้าใจขั้นตอนไหน?</div>
        <a href="tel:02XXXXXXX" className="text-lg font-bold text-teal-700 whitespace-nowrap">
          โทร 02-XXX-XXXX
        </a>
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
