import React, { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import {
  Card,
  Badge,
  Button,
  ErrorBanner,
  Spinner,
  EmptyState,
  Modal,
  Label,
  Input,
  Select,
} from '../../components/ui.jsx';
import { EventApi } from '../../api/client.js';
import { Plus, CalendarClock, UtensilsCrossed, Shirt, Settings2 } from 'lucide-react';

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];

function monthIndex(name) {
  const i = THAI_MONTHS.indexOf(name);
  return i === -1 ? 99 : i;
}

function toDateInputValue(v) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function requestWindowState(ev) {
  if (!ev.RequestOpenDate || !ev.RequestCloseDate) {
    return { label: 'ยังไม่เปิดรับคำขอ', tone: 'neutral' };
  }
  const today = new Date();
  const open = new Date(ev.RequestOpenDate);
  const close = new Date(ev.RequestCloseDate);
  if (today < open) return { label: 'กำหนดวันเปิดรับไว้ล่วงหน้า', tone: 'info' };
  if (today > close) return { label: 'ปิดรับคำขอแล้ว', tone: 'neutral' };
  return { label: 'เปิดรับคำขออยู่ตอนนี้', tone: 'success' };
}

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    month: THAI_MONTHS[new Date().getMonth()],
    year: String(new Date().getFullYear() + 543),
    eventDateRange: '',
    salaryPaymentDate: '',
    foodZoneOpen: true,
    goodsZoneOpen: false,
  });

  const [windowEvent, setWindowEvent] = useState(null);
  const [windowForm, setWindowForm] = useState({ openDate: '', closeDate: '' });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await EventApi.list(false);
      const items = (res.items || []).slice().sort((a, b) => {
        if (String(a.Year) !== String(b.Year)) return String(a.Year).localeCompare(String(b.Year));
        return monthIndex(a.Month) - monthIndex(b.Month);
      });
      setEvents(items);
    } catch (err) {
      setError(err.message || 'โหลดรายการงวดตลาดนัดไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate() {
    setSaving(true);
    setError('');
    try {
      await EventApi.create(createForm);
      setShowCreate(false);
      setCreateForm((f) => ({ ...f, eventDateRange: '', salaryPaymentDate: '' }));
      await load();
    } catch (err) {
      setError(err.message || 'เพิ่มงวดใหม่ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  }

  function openWindowModal(ev) {
    setWindowEvent(ev);
    setWindowForm({
      openDate: toDateInputValue(ev.RequestOpenDate),
      closeDate: toDateInputValue(ev.RequestCloseDate),
    });
  }

  async function handleSaveWindow() {
    if (!windowEvent) return;
    setSaving(true);
    setError('');
    try {
      await EventApi.setRequestWindow(windowEvent.EventID, windowForm.openDate, windowForm.closeDate);
      setWindowEvent(null);
      await load();
    } catch (err) {
      setError(err.message || 'บันทึกช่วงเปิดรับคำขอไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="งวดตลาดนัด"
        subtitle="กำหนดวันจัดงานและเปิด-ปิดช่วงรับคำขอเข้าร่วมของแต่ละงวด"
        actions={
          <Button icon={Plus} onClick={() => setShowCreate(true)}>
            เพิ่มงวดใหม่
          </Button>
        }
      />
      <div className="flex-1 overflow-auto p-7 flex flex-col gap-5">
        <ErrorBanner message={error} />
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : events.length === 0 ? (
          <Card>
            <EmptyState icon={CalendarClock} message='ยังไม่มีงวดตลาดนัดในระบบ — กด "เพิ่มงวดใหม่" เพื่อเริ่มต้น' />
          </Card>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {events.map((ev) => {
              const ws = requestWindowState(ev);
              return (
                <Card key={ev.EventID} className="p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[15px] font-extrabold text-ink">
                        {ev.Month} {ev.Year}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {ev.EventDateRange ? `วันที่จัดงาน ${ev.EventDateRange}` : 'ยังไม่ระบุวันที่จัดงาน'}
                      </div>
                    </div>
                    <Badge tone={ws.tone}>{ws.label}</Badge>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge tone={ev.FoodZoneOpen === 'TRUE' || ev.FoodZoneOpen === true ? 'success' : 'neutral'}>
                      <UtensilsCrossed size={11} strokeWidth={2.5} /> โซนอาหาร
                      {(ev.FoodZoneOpen === 'TRUE' || ev.FoodZoneOpen === true) ? 'เปิด' : 'ปิด'}
                    </Badge>
                    <Badge tone={ev.GoodsZoneOpen === 'TRUE' || ev.GoodsZoneOpen === true ? 'success' : 'neutral'}>
                      <Shirt size={11} strokeWidth={2.5} /> โซนสินค้า
                      {(ev.GoodsZoneOpen === 'TRUE' || ev.GoodsZoneOpen === true) ? 'เปิด' : 'ปิด'}
                    </Badge>
                  </div>

                  <div className="text-xs text-slate-500 border-t border-slate-100 pt-3">
                    ช่วงรับคำขอ:{' '}
                    {ev.RequestOpenDate && ev.RequestCloseDate ? (
                      <>
                        {new Date(ev.RequestOpenDate).toLocaleDateString('th-TH')} –{' '}
                        {new Date(ev.RequestCloseDate).toLocaleDateString('th-TH')}
                      </>
                    ) : (
                      'ยังไม่ได้กำหนด'
                    )}
                  </div>

                  <Button variant="outline" icon={Settings2} className="mt-1" onClick={() => openWindowModal(ev)}>
                    ตั้งช่วงเปิดรับคำขอ
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {showCreate && (
        <Modal
          title="เพิ่มงวดตลาดนัดใหม่"
          onClose={() => setShowCreate(false)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setShowCreate(false)} disabled={saving}>
                ยกเลิก
              </Button>
              <Button onClick={handleCreate} disabled={saving}>
                {saving ? <Spinner className="w-4 h-4 border-white/40 border-t-white" /> : 'บันทึกงวดใหม่'}
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label required>เดือน</Label>
                <Select
                  value={createForm.month}
                  onChange={(e) => setCreateForm((f) => ({ ...f, month: e.target.value }))}
                >
                  {THAI_MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label required>ปี (พ.ศ.)</Label>
                <Input
                  value={createForm.year}
                  onChange={(e) => setCreateForm((f) => ({ ...f, year: e.target.value }))}
                  placeholder="เช่น 2570"
                />
              </div>
            </div>
            <div>
              <Label>วันที่จัดงาน (ในเดือนนี้)</Label>
              <Input
                value={createForm.eventDateRange}
                onChange={(e) => setCreateForm((f) => ({ ...f, eventDateRange: e.target.value }))}
                placeholder="เช่น 28-30"
              />
            </div>
            <div>
              <Label>วันจ่ายเงินเดือน (อ้างอิงกำหนดวันตลาดนัด)</Label>
              <Input
                value={createForm.salaryPaymentDate}
                onChange={(e) => setCreateForm((f) => ({ ...f, salaryPaymentDate: e.target.value }))}
                placeholder="เช่น 28"
              />
            </div>
            <div className="flex items-center gap-5">
              <label className="flex items-center gap-2 text-[13.5px] font-medium text-ink">
                <input
                  type="checkbox"
                  checked={createForm.foodZoneOpen}
                  onChange={(e) => setCreateForm((f) => ({ ...f, foodZoneOpen: e.target.checked }))}
                  className="w-4 h-4 accent-teal-700"
                />
                เปิดโซนอาหาร
              </label>
              <label className="flex items-center gap-2 text-[13.5px] font-medium text-ink">
                <input
                  type="checkbox"
                  checked={createForm.goodsZoneOpen}
                  onChange={(e) => setCreateForm((f) => ({ ...f, goodsZoneOpen: e.target.checked }))}
                  className="w-4 h-4 accent-teal-700"
                />
                เปิดโซนสินค้า
              </label>
            </div>
          </div>
        </Modal>
      )}

      {windowEvent && (
        <Modal
          title={`ตั้งช่วงเปิดรับคำขอ — ${windowEvent.Month} ${windowEvent.Year}`}
          onClose={() => setWindowEvent(null)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setWindowEvent(null)} disabled={saving}>
                ยกเลิก
              </Button>
              <Button onClick={handleSaveWindow} disabled={saving}>
                {saving ? <Spinner className="w-4 h-4 border-white/40 border-t-white" /> : 'บันทึก'}
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <p className="text-[13px] text-slate-500 m-0">
              ในช่วงวันนี้ ร้านค้าจะเห็นงวดนี้ขึ้นในหน้า "ยื่นคำขอเข้าร่วม" ของตัวเอง และสามารถกดขอจองล็อคได้
            </p>
            <div>
              <Label required>เปิดรับคำขอตั้งแต่วันที่</Label>
              <Input
                type="date"
                value={windowForm.openDate}
                onChange={(e) => setWindowForm((f) => ({ ...f, openDate: e.target.value }))}
              />
            </div>
            <div>
              <Label required>ปิดรับคำขอวันที่</Label>
              <Input
                type="date"
                value={windowForm.closeDate}
                onChange={(e) => setWindowForm((f) => ({ ...f, closeDate: e.target.value }))}
              />
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
