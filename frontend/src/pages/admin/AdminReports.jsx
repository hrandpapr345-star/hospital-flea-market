import React from 'react';
import PageHeader from '../../components/PageHeader.jsx';
import { Card } from '../../components/ui.jsx';

export default function AdminReports() {
  return (
    <>
      <PageHeader title="รายงาน" />
      <div className="flex-1 overflow-auto p-7">
        <Card className="p-8 text-center text-slate-400 text-sm">
          ส่วนรายงานสรุป (ReportService) ยังไม่เปิดใช้งาน — รอออกแบบร่วมกับชุดรายงานที่ฝ่ายต้องการใช้จริง
          เช่น สรุปรายได้รายงวด, อัตราการเข้าร่วม, และสถิติการระงับสิทธิ์
        </Card>
      </div>
    </>
  );
}
