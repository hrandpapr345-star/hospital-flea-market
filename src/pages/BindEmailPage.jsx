import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthApi } from '../api/client.js';
import { Button, ErrorBanner, Spinner } from '../components/ui.jsx';

const RESEND_SECONDS = 300; // 5 นาที

// สำหรับร้านค้าเดิมที่ Migrate มาแบบไม่มีอีเมลในระบบ (มีแต่เบอร์โทร+ชื่อ)
// ให้ยืนยันตัวตนด้วยเบอร์โทร+ชื่อ แล้วผูกอีเมลใหม่เข้าบัญชี ยืนยันด้วย OTP แล้ว Login ให้เลยในขั้นตอนเดียว
export default function BindEmailPage() {
  const { applySession } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [bindingId, setBindingId] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (step !== 'otp') return;
    setSecondsLeft(RESEND_SECONDS);
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  async function handleRequestBinding(e) {
    e.preventDefault();
    setError('');
    if (!phone.trim() || !fullName.trim() || !email.trim()) {
      setError('กรุณากรอกเบอร์โทรศัพท์ ชื่อ-นามสกุล และอีเมลให้ครบ');
      return;
    }
    setLoading(true);
    try {
      const res = await AuthApi.requestEmailBinding(phone.trim(), fullName.trim(), email.trim());
      setBindingId(res.bindingId);
      setStep('otp');
      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (err) {
      setError(err.message || 'ส่งคำขอไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }

  function handleOtpChange(idx, val) {
    const digit = val.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (digit && idx < 5) otpRefs.current[idx + 1]?.focus();
  }

  function handleOtpKeyDown(idx, e) {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError('');
    const code = otp.join('');
    if (code.length !== 6) {
      setError('กรุณากรอกรหัส OTP ให้ครบ 6 หลัก');
      return;
    }
    setLoading(true);
    try {
      const res = await AuthApi.verifyEmailBinding(bindingId, code);
      applySession(res);
      navigate('/vendor', { replace: true });
    } catch (err) {
      setError(err.message || 'รหัส OTP ไม่ถูกต้องหรือหมดอายุ');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError('');
    setLoading(true);
    try {
      const res = await AuthApi.requestEmailBinding(phone.trim(), fullName.trim(), email.trim());
      setBindingId(res.bindingId);
      setSecondsLeft(RESEND_SECONDS);
    } catch (err) {
      setError(err.message || 'ส่งคำขอไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-surface">
      <div className="w-full max-w-[480px] bg-white rounded-[18px] shadow-[0_10px_40px_rgba(15,23,23,0.08)] p-9 flex flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-[16px] bg-teal-700 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M11 4H13V11H20V13H13V20H11V13H4V11H11V4Z" fill="#F2F8F6" />
            </svg>
          </div>
          <div>
            <h1 className="m-0 text-[26px] leading-tight font-bold text-ink">ตลาดนัดโรงพยาบาล</h1>
            <p className="mt-2 text-lg text-slate-500">เพิ่มอีเมลเข้าสู่ระบบ (ร้านค้าเดิม)</p>
          </div>
        </div>

        <ErrorBanner message={error} />

        {step === 'form' && (
          <form onSubmit={handleRequestBinding} className="flex flex-col gap-5">
            <p className="m-0 text-base text-slate-600 leading-relaxed text-center">
              สำหรับร้านค้าที่เคยลงทะเบียนไว้ก่อนหน้านี้ และยังไม่เคยเพิ่มอีเมลในระบบ<br />
              กรุณากรอกข้อมูลเดิมเพื่อยืนยันตัวตน แล้วเพิ่มอีเมลที่จะใช้เข้าสู่ระบบต่อไป
            </p>
            <div className="flex flex-col gap-2.5">
              <label htmlFor="bindPhone" className="text-lg font-semibold text-slate-700">
                เบอร์โทรศัพท์ (ที่เคยลงทะเบียนไว้)
              </label>
              <input
                id="bindPhone"
                type="tel"
                inputMode="tel"
                autoFocus
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08X-XXX-XXXX"
                className="h-16 rounded-2xl border-2 border-slate-200 px-5 text-xl text-ink focus:outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/15"
              />
            </div>
            <div className="flex flex-col gap-2.5">
              <label htmlFor="bindName" className="text-lg font-semibold text-slate-700">
                ชื่อ-นามสกุล (ตามที่ลงทะเบียนไว้)
              </label>
              <input
                id="bindName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="ชื่อ นามสกุล"
                className="h-16 rounded-2xl border-2 border-slate-200 px-5 text-xl text-ink focus:outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/15"
              />
            </div>
            <div className="flex flex-col gap-2.5">
              <label htmlFor="bindEmail" className="text-lg font-semibold text-slate-700">
                อีเมลที่จะใช้เข้าสู่ระบบต่อไป
              </label>
              <input
                id="bindEmail"
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-16 rounded-2xl border-2 border-slate-200 px-5 text-xl text-ink focus:outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/15"
              />
            </div>
            <Button type="submit" disabled={loading} className="h-16 w-full text-xl">
              {loading ? <Spinner /> : 'ขอรหัสยืนยัน'}
            </Button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerify} className="flex flex-col gap-5">
            <p className="m-0 text-lg text-slate-600 leading-relaxed text-center">
              ระบบส่งรหัสไปที่อีเมล<br />
              <strong className="text-ink break-all">{email}</strong> แล้ว<br />
              กรุณาเปิดอีเมล แล้วกรอกรหัส 6 หลักด้านล่าง
            </p>
            <div className="flex gap-2 justify-center">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (otpRefs.current[idx] = el)}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  maxLength={1}
                  inputMode="numeric"
                  aria-label={`หลักที่ ${idx + 1}`}
                  className="w-12 h-16 sm:w-14 sm:h-[72px] text-center text-3xl font-bold rounded-2xl border-2 border-slate-200 text-ink focus:outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/15"
                />
              ))}
            </div>
            <Button type="submit" disabled={loading} className="h-16 w-full text-xl">
              {loading ? <Spinner /> : 'ยืนยันและเข้าสู่ระบบ'}
            </Button>
            <div className="flex flex-col items-center gap-3">
              {secondsLeft > 0 ? (
                <span className="text-base text-slate-500">ขอรหัสใหม่ได้ในอีก {mm}:{ss} นาที</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-base text-teal-700 font-bold bg-transparent border-none underline"
                >
                  ส่งรหัสให้ใหม่อีกครั้ง
                </button>
              )}
              <button
                type="button"
                onClick={() => setStep('form')}
                className="bg-transparent border-none text-slate-500 text-base underline"
              >
                ← กลับไปแก้ข้อมูล
              </button>
            </div>
          </form>
        )}

        <div className="border-t border-slate-100 pt-5 text-center flex flex-col gap-2">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="bg-transparent border-none text-teal-700 text-base font-bold underline"
          >
            มีอีเมลในระบบอยู่แล้ว? เข้าสู่ระบบตามปกติ
          </button>
          <p className="m-0 text-base text-slate-400">เข้าใช้งานไม่ได้ หรือไม่แน่ใจขั้นตอนไหน?</p>
          <a href="tel:038320200,23400" className="block m-0.5 mt-1 text-lg font-bold text-teal-700">
            โทร 0 3832 0200 ต่อ 23400, 23417, 23472, 23455
          </a>
          <p className="m-0 mt-1 text-sm text-slate-400">
            คณะกรรมการตลาดนัดโรงพยาบาลสมเด็จพระบรมราชเทวี ณ ศรีราชา
          </p>
        </div>
      </div>
    </div>
  );
}
