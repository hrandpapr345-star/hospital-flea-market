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
      <div className="min-h-screen w-full flex items-center justify-center p-6 bg-surface">
        <div className="w-full max-w-[460px] bg-white rounded-[18px] shadow-[0_10px_40px_rgba(15,23,23,0.08)] p-9 text-center flex flex-col gap-5 items-center">
          <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center text-3xl">✓</div>
          <h1 className="m-0 text-2xl font-bold text-ink">ส่งใบสมัครเรียบร้อยแล้ว</h1>
          <p className="m-0 text-lg text-slate-500 leading-relaxed">
            คณะกรรมการตลาดนัดโรงพยาบาลสมเด็จพระบรมราชเทวี ณ ศรีราชา จะตรวจสอบใบสมัครของท่าน
            และติดต่อกลับทางเบอร์โทรหรืออีเมลที่แจ้งไว้
          </p>
          <Link to="/login" className="text-teal-700 text-lg font-bold underline">
            ไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-5 sm:p-8 bg-surface">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[560px] bg-white rounded-[18px] shadow-[0_10px_40px_rgba(15,23,23,0.08)] p-7 sm:p-9 flex flex-col gap-6"
      >
        <div>
          <h1 className="m-0 text-2xl font-bold text-ink">สมัครร้านค้าใหม่</h1>
          <p className="mt-2 text-base text-slate-500">ตลาดนัดโรงพยาบาล</p>
          <p className="mt-2 text-sm text-slate-400">ช่องที่มี * จำเป็นต้องกรอก</p>
        </div>

        <ErrorBanner message={error} />

        <Field label="ชื่อร้านค้า / ชื่อผู้สมัคร *">
          <Input value={form.fullName} onChange={(v) => set('fullName', v)} />
        </Field>

        <Field label="เบอร์โทรศัพท์ *">
          <Input
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(v) => set('phone', v)}
            placeholder="08X-XXX-XXXX"
          />
        </Field>

        <Field label="เบอร์โทรสำรอง (ถ้ามี)">
          <Input type="tel" inputMode="tel" value={form.phoneSecondary} onChange={(v) => set('phoneSecondary', v)} />
        </Field>

        <Field label="อีเมล * (ใช้รับรหัสผ่านเข้าระบบ)">
          <Input type="email" value={form.email} onChange={(v) => set('email', v)} />
        </Field>

        <Field label="LINE ID (ถ้ามี)">
          <Input value={form.lineId} onChange={(v) => set('lineId', v)} />
        </Field>

        <Field label="หมวดสินค้า *">
          <select
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className="h-14 rounded-2xl border-2 border-slate-200 px-4 text-lg text-ink focus:outline-none focus:border-teal-700"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="รายละเอียดสินค้าที่จะขาย">
          <textarea
            value={form.productDescription}
            onChange={(e) => set('productDescription', e.target.value)}
            rows={3}
            className="rounded-2xl border-2 border-slate-200 px-4 py-3 text-lg text-ink focus:outline-none focus:border-teal-700 resize-none"
          />
        </Field>

        <Field label="จำนวนล็อคที่ต้องการ">
          <Input type="number" min={1} value={form.lotsRequested} onChange={(v) => set('lotsRequested', v)} />
        </Field>

        <Field label="ประเภทเชื้อเพลิง (ถ้ามี)">
          <Input value={form.fuelType} onChange={(v) => set('fuelType', v)} placeholder="เช่น แก๊ส, ไฟฟ้า" />
        </Field>

        <Button type="submit" disabled={loading} className="h-16 w-full mt-2 text-xl">
          {loading ? <Spinner /> : 'ส่งใบสมัคร'}
        </Button>

        <Link to="/login" className="text-center text-base text-slate-500 underline">
          เป็นร้านค้าอยู่แล้ว? เข้าสู่ระบบ
        </Link>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-lg font-semibold text-slate-700">{label}</label>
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
      className="h-14 rounded-2xl border-2 border-slate-200 px-4 text-lg text-ink focus:outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/15"
      {...props}
    />
  );
}
