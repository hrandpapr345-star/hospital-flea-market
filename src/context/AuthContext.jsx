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

  const requestOtp = useCallback((phone) => AuthApi.requestOtp(phone), []);

  const verifyOtp = useCallback(async (phone, otp) => {
    const res = await AuthApi.verifyOtp(phone, otp);
    storeSession(res.sessionToken, res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await AuthApi.logout();
    } catch {
      // ไม่เป็นไรถ้าเรียก logout ฝั่ง server ไม่สำเร็จ ก็ยังเคลียร์ฝั่ง client ต่อ
    }
    clearSession();
    setUser(null);
  }, []);

  const value = { user, checking, requestOtp, verifyOtp, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth ต้องใช้ภายใน <AuthProvider>');
  return ctx;
}
