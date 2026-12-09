import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, ErrorBanner, Spinner } from '../components/ui.jsx';

const RESEND_SECONDS = 300; // 5 นาที

export default function LoginPage() {
  const { requestOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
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

  async function handleRequestOtp(e) {
    e.preventDefault();
    setError('');
    if (!phone.trim()) {
      setError('กรุณากรอกเบอร์โทรศัพท์');
      return;
    }
    setLoading(true);
    try {
      const res = await requestOtp(phone.trim());
      setMaskedEmail(res.maskedEmail || '');
      setStep('otp');
      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (err) {
      setError(err.message || 'ขอรหัส OTP ไม่สำเร็จ');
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

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    const code = otp.join('');
    if (code.length !== 6) {
      setError('กรุณากรอกรหัส OTP ให้ครบ 6 หลัก');
      return;
    }
    setLoading(true);
    try {
      const user = await verifyOtp(phone.trim(), code);
      const from = location.state?.from;
      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/vendor', { replace: true });
      }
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
      await requestOtp(phone.trim());
      setSecondsLeft(RESEND_SECONDS);
    } catch (err) {
      setError(err.message || 'ขอรหัส OTP ไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-8 bg-surface">
      <div className="w-full max-w-[400px] bg-white rounded-[14px] shadow-[0_10px_40px_rgba(15,23,23,0.08)] p-10 flex flex-col gap-7">
        <div className="flex flex-col items-center gap-3.5 text-center">
          <div className="w-14 h-14 rounded-[14px] bg-teal-700 flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M11 4H13V11H20V13H13V20H11V13H4V11H11V4Z" fill="#F2F8F6" />
            </svg>
          </div>
          <div>
            <h1 className="m-0 text-xl font-bold text-ink">ตลาดนัดโรงพยาบาล</h1>
            <p className="mt-1 text-[13px] text-slate-500">ระบบบริหารจัดการร้านค้า</p>
          </div>
        </div>

        <ErrorBanner message={error} />

        {step === 'phone' && (
          <form onSubmit={handleRequestOtp} className="flex flex-col gap-[18px]">
            <div className="flex flex-col gap-2">
              <label htmlFor="phone" className="text-[13px] font-semibold text-slate-700">
                เบอร์โทรศัพท์
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08X-XXX-XXXX"
                className="h-12 rounded-xl border-[1.5px] border-slate-200 px-4 text-[15px] text-ink focus:outline-none focus:border-teal-700 focus:ring-[3px] focus:ring-teal-700/15"
              />
            </div>
            <Button type="submit" disabled={loading} className="h-12 w-full">
              {loading ? <Spinner /> : 'ขอรหัส OTP'}
            </Button>
            <p className="m-0 text-xs text-slate-400 text-center leading-relaxed">
              รหัสยืนยัน 6 หลักจะถูกส่งไปยังอีเมลที่ผูกไว้กับเบอร์นี้
            </p>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleLogin} className="flex flex-col gap-[18px]">
            <p className="m-0 text-[13.5px] text-slate-600 leading-relaxed">
              ส่งรหัส OTP ไปที่ <strong className="text-ink">{maskedEmail || 'อีเมลที่ผูกไว้'}</strong> แล้ว
              <br />
              กรุณากรอกรหัส 6 หลักด้านล่าง
            </p>
            <div className="flex gap-2 justify-between">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (otpRefs.current[idx] = el)}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  maxLength={1}
                  inputMode="numeric"
                  className="w-11 h-[52px] text-center text-xl font-bold rounded-[10px] border-[1.5px] border-slate-200 text-ink focus:outline-none focus:border-teal-700 focus:ring-[3px] focus:ring-teal-700/15"
                />
              ))}
            </div>
            <Button type="submit" disabled={loading} className="h-12 w-full">
              {loading ? <Spinner /> : 'เข้าสู่ระบบ'}
            </Button>
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="bg-transparent border-none text-slate-500 text-[13px] p-0"
              >
                ← กลับ
              </button>
              {secondsLeft > 0 ? (
                <span className="text-[13px] text-slate-400">ขอรหัสใหม่ได้ในอีก {mm}:{ss}</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-[13px] text-teal-700 font-semibold bg-transparent border-none p-0"
                >
                  ส่งรหัสอีกครั้ง
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
