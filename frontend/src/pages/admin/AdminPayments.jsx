import React, { useEffect, useState, useCallback } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { Button, Badge, ErrorBanner, Spinner, EmptyState, Th, Td } from '../../components/ui.jsx';
import { PaymentApi } from '../../api/client.js';

export default function AdminPayments() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await PaymentApi.list({ status: 'SlipSubmitted' });
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'โหลดรายการสลิปไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleApprove(paymentId) {
    const receiptBookNo = window.prompt('เลขที่เล่มใบเสร็จ:');
    if (receiptBookNo === null) return;
    const receiptNo = window.prompt('เลขที่ใบเสร็จ:');
    if (receiptNo === null) return;
    setBusyId(paymentId);
    setError('');
    try {
      await PaymentApi.verifySlip(paymentId, true, receiptBookNo, receiptNo);
      setItems((prev) => prev.filter((p) => p.PaymentID !== paymentId));
    } catch (err) {
      setError(err.message || 'ยืนยันสลิปไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(paymentId) {
    const reason = window.prompt('เหตุผลที่ปฏิเสธสลิปนี้:');
    if (reason === null) return;
    setBusyId(paymentId);
    setError('');
    try {
      await PaymentApi.verifySlip(paymentId, false, null, null, reason);
      setItems((prev) => prev.filter((p) => p.PaymentID !== paymentId));
    } catch (err) {
      setError(err.message || 'ปฏิเสธสลิปไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader title="ตรวจสลิปโอนเงิน" subtitle={`${items.length} รายการรอตรวจ`} />
      <div className="flex-1 overflow-auto p-7 flex flex-col gap-4">
        <ErrorBanner message={error} />
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : items.length === 0 ? (
          <EmptyState message="ไม่มีสลิปที่รอตรวจในขณะนี้" />
        ) : (
          <div className="bg-white border border-slate-200 rounded-[14px] overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <Th>รหัสร้านค้า</Th>
                  <Th>ยอดที่ต้องชำระ</Th>
                  <Th>ครบกำหนด</Th>
                  <Th>สถานะ</Th>
                  <Th align="right">การดำเนินการ</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.PaymentID} className="border-t border-slate-100">
                    <Td className="font-semibold text-ink">{p.VendorID}</Td>
                    <Td>฿{Number(p.AmountDue).toLocaleString()}</Td>
                    <Td className="text-slate-500">
                      {p.DueDate ? new Date(p.DueDate).toLocaleDateString('th-TH') : '-'}
                    </Td>
                    <Td>
                      <Badge tone="warning">{p.Status}</Badge>
                    </Td>
                    <Td align="right">
                      <div className="flex gap-2 justify-end">
                        <Button onClick={() => handleApprove(p.PaymentID)} disabled={busyId === p.PaymentID}>
                          {busyId === p.PaymentID ? <Spinner /> : 'ยืนยัน'}
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleReject(p.PaymentID)}
                          disabled={busyId === p.PaymentID}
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
