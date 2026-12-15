import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AuthApi,
  getStoredSession,
  getStoredUser,
  storeSession,
  clearSession,
} from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [checking, setChecking] = useState(true);

  // ตอนเปิดแอปครั้งแรก ถ้ามี session token เก่าอยู่ ให้ตรวจสอบว่ายังใช้ได้ไหม
  useEffect(() => {
    const token = getStoredSession();
    if (!token) {
      setChecking(false);
      return;
    }
    AuthApi.validateSession()
      .then((res) => {
        setUser(res.user);
      })
      .catch(() => {
        clearSession();
        setUser(null);
      })
      .finally(() => setChecking(false));
  }, []);

  const requestOtp = useCallback((email) => AuthApi.requestOtp(email), []);

  // รับ {token, user} ที่ได้จาก backend แล้วเก็บ session + ตั้งเป็นผู้ใช้ปัจจุบัน
  // ใช้ร่วมกันทั้งตอน login ปกติ (verifyOtp) และตอนผูกอีเมลครั้งแรกสำเร็จ (BindEmailPage)
  const applySession = useCallback((res) => {
    // หมายเหตุ: ช่อง token ที่ backend ส่งกลับมาชื่อ "token" (ไม่ใช่ "sessionToken")
    // เดิมโค้ดจุดนี้อ้างผิดชื่อช่อง ทำให้ session ไม่เคยถูกบันทึกจริง ส่งผลให้ API ที่ต้อง login ต่อจากนั้นพังหมด - แก้ไปด้วยในคราวนี้
    storeSession(res.token, res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const verifyOtp = useCallback(async (email, otp) => {
    const res = await AuthApi.verifyOtp(email, otp);
    return applySession(res);
  }, [applySession]);

  const logout = useCallback(async () => {
    try {
      await AuthApi.logout();
    } catch {
      // ไม่เป็นไรถ้าเรียก logout ฝั่ง server ไม่สำเร็จ ก็ยังเคลียร์ฝั่ง client ต่อ
    }
    clearSession();
    setUser(null);
  }, []);

  const value = { user, checking, requestOtp, verifyOtp, logout, applySession };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth ต้องใช้ภายใน <AuthProvider>');
  return ctx;
}
