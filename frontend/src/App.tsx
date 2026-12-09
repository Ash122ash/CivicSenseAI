import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';

// Common / Shared Pages
import { DashboardPage } from './pages/DashboardPage';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { IncidentDetailPage } from './pages/IncidentDetailPage';

// Citizen Specific Pages
import { MyReportsPage } from './pages/MyReportsPage';
import { NearbyIssuesPage } from './pages/NearbyIssuesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { HelpSupportPage } from './pages/HelpSupportPage';

// Admin & Field Staff Operational Pages
import { IncidentListPage } from './pages/IncidentListPage';
import { MapPage } from './pages/MapPage';
import { WorkAssignmentsPage } from './pages/WorkAssignmentsPage';
import { ResolutionVerificationPage } from './pages/ResolutionVerificationPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsStaffPage } from './pages/SettingsStaffPage';
import { WorkerViewPage } from './pages/WorkerViewPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Authentication */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Authenticated Application Shell */}
          <Route element={<AppShell />}>
            {/* Primary Citizen Workflows & Common Fallback */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/report" element={<ReportIssuePage />} />
            <Route path="/my-reports" element={<MyReportsPage />} />
            <Route path="/nearby" element={<NearbyIssuesPage />} />
            <Route path="/civic-map" element={<MapPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/help" element={<HelpSupportPage />} />
            <Route path="/incidents/:id" element={<IncidentDetailPage />} />

            {/* Municipal Admin Simplified Workspace */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <IncidentListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/map"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <MapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/assignments"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <WorkAssignmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/verification"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <ResolutionVerificationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <SettingsStaffPage />
                </ProtectedRoute>
              }
            />

            {/* Legacy URL Aliases (Seamlessly Redirect / Serve Established Links) */}
            <Route
              path="/incidents"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN', 'FIELD_WORKER']}>
                  <IncidentListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/map"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN', 'FIELD_WORKER']}>
                  <MapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN', 'FIELD_WORKER']}>
                  <WorkAssignmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/verification"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <ResolutionVerificationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/predictions"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <SettingsStaffPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN']}>
                  <SettingsStaffPage />
                </ProtectedRoute>
              }
            />

            {/* Field Worker Dedicated Portal */}
            <Route
              path="/workers"
              element={
                <ProtectedRoute allowedRoles={['MUNICIPAL_ADMIN', 'FIELD_WORKER']}>
                  <WorkerViewPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Fallback to Dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
