import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RequireRole from './router/RequireRole.jsx';

import LoginPage from './pages/LoginPage.jsx';
import ApplyPage from './pages/ApplyPage.jsx';
import BindEmailPage from './pages/BindEmailPage.jsx';

import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminApplications from './pages/admin/AdminApplications.jsx';
import AdminEvents from './pages/admin/AdminEvents.jsx';
import AdminRequests from './pages/admin/AdminRequests.jsx';
import AdminAllocations from './pages/admin/AdminAllocations.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import AdminVendors from './pages/admin/AdminVendors.jsx';
import AdminReports from './pages/admin/AdminReports.jsx';

import VendorLayout from './pages/vendor/VendorLayout.jsx';
import VendorHome from './pages/vendor/VendorHome.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/bind-email" element={<BindEmailPage />} />
      <Route path="/apply" element={<ApplyPage />} />

      <Route
        path="/admin"
        element={
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="requests" element={<AdminRequests />} />
        <Route path="allocations" element={<AdminAllocations />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="vendors" element={<AdminVendors />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      <Route
        path="/vendor"
        element={
          <RequireRole role="vendor">
            <VendorLayout />
          </RequireRole>
        }
      >
        <Route index element={<VendorHome />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
