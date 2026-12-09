# ตลาดนัดโรงพยาบาล — Frontend (React)

เว็บแอปฝั่งหน้าบ้าน สร้างด้วย React + Vite + Tailwind CSS เชื่อมต่อกับ backend Google Apps Script
(19 Sheets เป็นฐานข้อมูล, phone + email-OTP login) ที่สร้างไว้ใน Phase 1–6

## โครงสร้างโปรเจกต์

```
src/
  api/client.js          ตัวกลางเรียก Apps Script Web App ทุก action
  context/AuthContext.jsx เก็บ session, ฟังก์ชัน login/logout
  router/RequireRole.jsx  ป้องกันเส้นทางตาม role (admin / vendor)
  components/             UI shared (Button, Card, Badge, ตาราง ฯลฯ)
  pages/
    LoginPage.jsx          เข้าสู่ระบบ (เบอร์โทร → OTP ทางอีเมล)
    ApplyPage.jsx           สมัครร้านค้าใหม่ (public, ไม่ต้อง login)
    admin/                  หน้าจอฝ่ายทรัพยากรบุคคล (7 เมนู)
    vendor/                 หน้าจอร้านค้า
```

## รันดูบนเครื่องตัวเอง

```bash
npm install
cp .env.example .env.local   # แล้วแก้ VITE_API_URL ให้เป็น URL ของ Apps Script Web App ที่ deploy ไว้
npm run dev
```

## ขึ้น GitHub แบบจัดเต็มในคราวเดียว (ตามที่ตกลงไว้)

1. สร้าง repository ใหม่บน GitHub (เช่น `hospital-flea-market`) — ตั้งเป็น Public หรือ Private ก็ได้
   (ถ้า Private ต้องมี GitHub Pro/Team ขึ้นไปถึงจะเปิด GitHub Pages ได้)
2. อัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้น repo (ลาก-วางทั้งโฟลเดอร์ในหน้าเว็บ GitHub ก็ได้ หรือใช้ `git push`)
3. ไปที่ repo → **Settings → Pages** → เลือก Source เป็น **GitHub Actions**
4. ไปที่ **Settings → Secrets and variables → Actions → แท็บ Variables** แล้วเพิ่ม:
   - `VITE_API_URL` = URL ของ Apps Script Web App (ลงท้ายด้วย `/exec`)
   - `VITE_BASE_PATH` = `/ชื่อ-repo/` (เช่น `/hospital-flea-market/`) — ถ้าไม่ตั้ง จะ default เป็น `/hospital-flea-market/`
5. push ขึ้น branch `main` (หรือกด **Run workflow** ที่แท็บ Actions ด้วยตัวเอง) — GitHub Actions
   (`.github/workflows/deploy.yml` ที่แนบมาให้แล้ว) จะ build และขึ้นเว็บให้อัตโนมัติ
6. รอ 1–2 นาที แล้วเข้าเว็บที่ `https://<ชื่อบัญชี>.github.io/<ชื่อ-repo>/`

ไม่ต้องตั้งค่าอะไรเพิ่มในเซิร์ฟเวอร์ — ทุกครั้งที่ push โค้ดใหม่ขึ้น `main` เว็บจะ build และอัปเดตเองอัตโนมัติ

## ข้อควรทราบสำคัญ — การอัปโหลดสลิปโอนเงิน

หน้าเว็บไม่มีสิทธิ์เรียก Google Drive API ได้โดยตรง (ไม่มี OAuth ของผู้ใช้ Google) ฝั่ง React
จึงอ่านไฟล์สลิปเป็น base64 แล้วส่งไปให้ Apps Script เป็นคนสร้างไฟล์ใน Drive เอง

ก่อนใช้งานจริง ต้องปรับฟังก์ชัน `uploadSlip` ใน `PaymentService.gs` (ที่ส่งมอบใน Phase 6)
จากที่รับ `(paymentId, driveFileId, fileType, fileSizeKB)` เป็นรับ `(paymentId, fileData, fileName, mimeType)`
แล้วใช้ `Utilities.base64Decode` + `DriveApp.createFile` สร้างไฟล์เองก่อนบันทึก `DriveFileID` ที่ได้ลง `Payment_Slips`
— เป็นการบ้านฝั่ง backend ที่ยังไม่ได้แก้ในรอบนี้

## สถานะที่ยังไม่ได้ต่อ

- **ReportService** (หน้ารายงาน) — ยังเป็นหน้า placeholder เพราะยังไม่ได้ออกแบบรายงานที่ต้องการจริง
- ปัญหา `AuthService is not defined` ที่พบตอนทดสอบ Apps Script จริง — ยังไม่ได้แก้ (รอไฟล์ AuthService.gs จริงมาตรวจสอบ)
