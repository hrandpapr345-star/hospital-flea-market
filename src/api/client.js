// ตัวกลางเรียก Google Apps Script Web App
//
// สำคัญ: ต้องส่งแบบ Content-Type: text/plain;charset=utf-8 เท่านั้น (ห้ามใช้ application/json)
// เพราะ Apps Script Web App ไม่รองรับ CORS preflight (OPTIONS) ของ application/json
// ฝั่ง Code.gs จะ JSON.parse(e.postData.contents) เอาเอง

const API_URL = import.meta.env.VITE_API_URL || 'https://script.google.com/macros/s/REPLACE_WITH_DEPLOYMENT_ID/exec';

const SESSION_KEY = 'fm_session_token';
const USER_KEY = 'fm_session_user';

export function getStoredSession() {
  return localStorage.getItem(SESSION_KEY) || null;
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function storeSession(sessionToken, user) {
  localStorage.setItem(SESSION_KEY, sessionToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * เรียก action หนึ่งตัวไปที่ Apps Script backend
 * @param {string} action - ชื่อ action ตรงกับ case ใน Code.gs (เช่น 'requestOtp', 'listVendors')
 * @param {object} payload - ข้อมูลที่ส่งไปพร้อม action นั้น
 * @param {{auth?: boolean}} opts - auth:true จะแนบ session token ที่เก็บไว้ให้อัตโนมัติ
 *
 * แก้บั๊กสำคัญ 15ธค69: เดิมส่ง body เป็น { action, ...payload } (ก้อนข้อมูลแบนราบ ไม่มี key "payload")
 * แต่ Code.gs อ่านด้วย `var payload = body.payload || {}` (คาดว่าข้อมูลอยู่ใต้ key "payload" ที่ซ้อนอยู่)
 * ผลคือ body.payload ไม่เคยมีจริง จึงกลายเป็น {} เสมอ -> ทุกช่องข้อมูลที่ส่งไป (เบอร์โทร/อีเมล, OTP, token, ฯลฯ)
 * หายไปหมดในทุก action ตั้งแต่สร้างมา นี่คือสาเหตุจริงของปัญหา "ไม่พบบัญชีผู้ใช้" ที่เจอมาตลอด
 * (ไม่ใช่ปัญหาข้อมูลเบอร์โทรในชีทอย่างที่สงสัยไว้ก่อนหน้านี้) แก้โดยห่อข้อมูลไว้ใต้ key "payload" ให้ตรงกับฝั่ง Code.gs
 */
export async function apiCall(action, payload = {}, opts = {}) {
  const innerPayload = { ...payload };

  if (opts.auth !== false) {
    const token = getStoredSession();
    if (token) innerPayload.token = token;
  }

  const body = { action, payload: innerPayload };

  let res;
  try {
    res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
    });
  } catch (err) {
    throw new ApiError('NETWORK_ERROR', 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ต', err);
  }

  let json;
  try {
    json = await res.json();
  } catch (err) {
    throw new ApiError('BAD_RESPONSE', 'เซิร์ฟเวอร์ตอบกลับข้อมูลที่อ่านไม่ได้', err);
  }

  if (!json.ok) {
    const code = json.code || 'UNKNOWN_ERROR';
    if (code === 'INVALID_SESSION' || code === 'SESSION_EXPIRED') {
      clearSession();
    }
    throw new ApiError(code, json.message || 'เกิดข้อผิดพลาด');
  }

  return json;
}

export class ApiError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.code = code;
    this.cause = cause;
  }
}

// ---------- Auth ----------
// เปลี่ยนจากเบอร์โทรศัพท์เป็นอีเมล (15ธค69) - OTP ส่งเข้าอีเมลเดียวกันนี้เหมือนเดิม
export const AuthApi = {
  requestOtp: (email) => apiCall('requestOtp', { email }, { auth: false }),
  verifyOtp: (email, otp) => apiCall('verifyOtp', { email, otp }, { auth: false }),
  validateSession: () => apiCall('validateSession', {}),
  logout: () => apiCall('logout', {}),
  // ร้านค้าเดิมที่ Migrate มาแบบไม่มีอีเมล - ผูกอีเมลครั้งแรกด้วยเบอร์โทร+ชื่อ แล้ว login ให้เลย
  requestEmailBinding: (phone, fullName, email) =>
    apiCall('requestEmailBinding', { phone, fullName, email }, { auth: false }),
  verifyEmailBinding: (bindingId, otp) =>
    apiCall('verifyEmailBinding', { bindingId, otp }, { auth: false }),
};

// ---------- Vendor applications (สมัครร้านค้าใหม่) ----------
export const ApplicationApi = {
  submit: (data) => apiCall('submitApplication', data, { auth: false }),
  // แก้บั๊ก 15ธค69: เดิมห่อเป็น { filters } อีกชั้น แต่ Code.gs อ่าน payload.status ตรงๆ ไม่ใช่ payload.filters.status
  // ทำให้ตัวกรองสถานะไม่เคยทำงานจริง (เห็นใบสมัครทุกสถานะปนกันหมด)
  list: (filters) => apiCall('listApplications', filters),
  approve: (applicationId) => apiCall('approveApplication', { applicationId }),
  reject: (applicationId, reason) => apiCall('rejectApplication', { applicationId, reason }),
};

// ---------- Vendors ----------
export const VendorApi = {
  list: (filters) => apiCall('listVendors', filters),
  getById: (vendorId) => apiCall('getVendorById', { vendorId }),
  updateStatus: (vendorId, status) => apiCall('updateVendorStatus', { vendorId, status }),
};

// ---------- Market events / allocation ----------
export const EventApi = {
  list: (onlyOpenForRequest) => apiCall('listEvents', { onlyOpenForRequest }),
  getById: (eventId) => apiCall('getEventById', { eventId }),
  setRequestWindow: (eventId, openDate, closeDate) =>
    apiCall('setRequestWindow', { eventId, openDate, closeDate }),
  create: (fields) => apiCall('createEvent', fields),
  update: (eventId, fields) => apiCall('updateEventDetails', { eventId, ...fields }),
};

export const RequestApi = {
  submit: (eventId, category, lotsRequested, notes) =>
    apiCall('submitMarketRequest', { eventId, category, lotsRequested, notes }),
  list: (eventId, status, vendorId) => apiCall('listRequests', { eventId, status, vendorId }),
  reject: (requestId, reason) => apiCall('rejectRequest', { requestId, reason }),
};

export const AllocationApi = {
  listAvailableStalls: (eventId, zoneType) => apiCall('listAvailableStalls', { eventId, zoneType }),
  stallMap: (eventId, zoneType) => apiCall('listStallMap', { eventId, zoneType }),
  approveAndAssign: (requestId, stallNumberId) =>
    apiCall('approveRequestAndAssignStall', { requestId, stallNumberId }),
  autoAssign: (requestId) => apiCall('autoAssignStall', { requestId }),
  forfeit: (allocationId, reason) => apiCall('forfeitAllocation', { allocationId, reason }),
  replaceVendor: (forfeitedAllocationId, newVendorId) =>
    apiCall('replaceVendor', { forfeitedAllocationId, newVendorId }),
  listForEvent: (eventId) => apiCall('listAllocationsForEvent', { eventId }),
};

// ---------- Payments ----------
export const PaymentApi = {
  create: (requestId, amountDue, dueDate) =>
    apiCall('createPaymentRecord', { requestId, amountDue, dueDate }),
  // หมายเหตุ: หน้าเว็บไม่มีสิทธิ์เรียก Google Drive API ตรง ๆ (ไม่มี OAuth ของ Google)
  // จึงส่งไฟล์เป็น base64 ไปให้ Apps Script เป็นคนสร้างไฟล์ใน Drive แทน
  // ฝั่ง PaymentService.gs ต้องปรับ uploadSlip ให้รับ (paymentId, fileData, fileName, mimeType)
  // แล้วใช้ Utilities.base64Decode + DriveApp.createFile สร้างไฟล์เอง ก่อนบันทึก DriveFileID ที่ได้ลง Payment_Slips
  uploadSlip: (paymentId, fileData, fileName, mimeType) =>
    apiCall('uploadSlip', { paymentId, fileData, fileName, mimeType }),
  verifySlip: (paymentId, approve, receiptBookNo, receiptNo, rejectReason) =>
    apiCall('verifySlip', { paymentId, approve, receiptBookNo, receiptNo, rejectReason }),
  list: (filters) => apiCall('listPayments', filters),
  checkOverdue: () => apiCall('checkAndForfeitOverduePayments', {}),
};

// ---------- Attendance ----------
export const AttendanceApi = {
  record: (eventDayId, vendorId, status, reason, notes) =>
    apiCall('recordAttendance', { eventDayId, vendorId, status, reason, notes }),
  bulkRecord: (eventDayId, records) => apiCall('bulkRecordAttendance', { eventDayId, records }),
  listForEventDay: (eventDayId) => apiCall('listAttendanceForEventDay', { eventDayId }),
  listForVendorInEvent: (vendorId, eventId) =>
    apiCall('listAttendanceForVendorInEvent', { vendorId, eventId }),
};

// ---------- Violations / suspensions ----------
export const ViolationApi = {
  report: (vendorId, attendanceId, description) =>
    apiCall('reportViolation', { vendorId, attendanceId, description }),
  list: (vendorId, pendingOnly) => apiCall('listViolations', { vendorId, pendingOnly }),
  recordVendorResponse: (violationId, response) =>
    apiCall('recordVendorResponse', { violationId, response }),
  decide: (violationId, decision, notes) =>
    apiCall('decideViolation', { violationId, decision, notes }),
  liftSuspension: (suspensionId) => apiCall('liftSuspension', { suspensionId }),
  listActiveSuspensions: () => apiCall('listActiveSuspensions', {}),
};
