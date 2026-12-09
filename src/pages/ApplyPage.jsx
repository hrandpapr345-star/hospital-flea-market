import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, ErrorBanner, Spinner } from '../components/ui.jsx';
import { ApplicationApi } from '../api/client.js';

const CATEGORIES = [
  { value: 'อาหารคาว', label: 'อาหารคาว' },
  { value: 'เครื่องดื่ม', label: 'เครื่องดื่ม/ของหวาน' },
  { value: 'โซนของใช้', label: 'โซนของใช้' },
];

const INITIAL = {
  fullName: '',
  phone: '',
  phoneSecondary: '',
  lineId: '',
  email: '',
  category: CATEGORIES[0].value,
  productDescription: '',
  lotsRequested: 1,
  fuelType: '',
  notes: '',
};

export default function ApplyPage() {
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim() || !form.phone.trim() || !form.email.trim()) {
      setError('กรุณากรอกชื่อร้าน เบอร์โทร และอีเมล ให้ครบ (จำเป็นสำหรับการส่งรหัส OTP)');
      return;
    }
    setLoading(true);
    try {
      await ApplicationApi.submit(form);
      setDone(true);
    } catch (err) {
      setError(err.message || 'ส่งใบสมัครไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-8 bg-surface">
        <div className="w-full max-w-[420px] bg-white rounded-[20px] shadow-[0_10px_40px_rgba(15,23,23,0.08)] p-10 text-center flex flex-col gap-4 items-center">
          <div className="w-14 h-14 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center text-2xl">✓</div>
          <h1 className="m-0 text-lg font-bold text-ink">ส่งใบสมัครเรียบร้อยแล้ว</h1>
          <p className="m-0 text-sm text-slate-500 leading-relaxed">
            ฝ่ายทรัพยากรบุคคลจะตรวจสอบใบสมัครของท่าน และติดต่อกลับทางเบอร์โทรหรืออีเมลที่แจ้งไว้
          </p>
          <Link to="/login" className="text-teal-700 text-sm font-semibold no-underline">
            ไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-8 bg-surface">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[520px] bg-white rounded-[20px] shadow-[0_10px_40px_rgba(15,23,23,0.08)] p-10 flex flex-col gap-5"
      >
        <div>
          <h1 className="m-0 text-xl font-bold text-ink">สมัครร้านค้าใหม่</h1>
          <p className="mt-1 text-[13px] text-slate-500">ตลาดนัดโรงพยาบาล</p>
        </div>

        <ErrorBanner message={error} />

        <Field label="ชื่อร้านค้า / ชื่อผู้สมัคร *">
          <Input value={form.fullName} onChange={(v) => set('fullName', v)} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="เบอร์โทรศัพท์ *">
            <Input value={form.phone} onChange={(v) => set('phone', v)} placeholder="08X-XXX-XXXX" />
          </Field>
          <Field label="เบอร์โทรสำรอง">
            <Input value={form.phoneSecondary} onChange={(v) => set('phoneSecondary', v)} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="อีเมล * (ใช้รับรหัส OTP)">
            <Input type="email" value={form.email} onChange={(v) => set('email', v)} />
          </Field>
          <Field label="LINE ID">
            <Input value={form.lineId} onChange={(v) => set('lineId', v)} />
          </Field>
        </div>

        <Field label="หมวดสินค้า *">
          <select
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className="h-11 rounded-xl border-[1.5px] border-slate-200 px-3.5 text-sm text-ink focus:outline-none focus:border-teal-700"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="รายละเอียดสินค้า">
          <textarea
            value={form.productDescription}
            onChange={(e) => set('productDescription', e.target.value)}
            rows={3}
            className="rounded-xl border-[1.5px] border-slate-200 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-teal-700 resize-none"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="จำนวนล็อคที่ต้องการ">
            <Input
              type="number"
              min={1}
              value={form.lotsRequested}
              onChange={(v) => set('lotsRequested', v)}
            />
          </Field>
          <Field label="ประเภทเชื้อเพลิง (ถ้ามี)">
            <Input value={form.fuelType} onChange={(v) => set('fuelType', v)} placeholder="เช่น แก๊ส, ไฟฟ้า" />
          </Field>
        </div>

        <Button type="submit" disabled={loading} className="h-12 w-full mt-2">
          {loading ? <Spinner /> : 'ส่งใบสมัคร'}
        </Button>

        <Link to="/login" className="text-center text-[13px] text-slate-400 no-underline">
          เป็นร้านค้าอยู่แล้ว? เข้าสู่ระบบ
        </Link>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-semibold text-slate-700">{label}</label>
      {children}
    </div>
  );
}

function Input({ type = 'text', value, onChange, ...props }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 rounded-xl border-[1.5px] border-slate-200 px-3.5 text-sm text-ink focus:outline-none focus:border-teal-700 focus:ring-[3px] focus:ring-teal-700/15"
      {...props}
    />
  );
}
