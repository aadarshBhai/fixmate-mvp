import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

import { HomePage } from './pages/HomePage';
import { FindTechniciansPage } from './pages/FindTechniciansPage';
import { TechnicianProfilePage } from './pages/TechnicianProfilePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';

import { CustomerRegisterPage } from './pages/auth/CustomerRegisterPage';
import { CustomerLoginPage } from './pages/auth/CustomerLoginPage';
import { TechnicianRegisterPage } from './pages/auth/TechnicianRegisterPage';
import { TechnicianLoginPage } from './pages/auth/TechnicianLoginPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';

import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { RepairRequestPage } from './pages/customer/RepairRequestPage';
import { BookingDetailsPage } from './pages/customer/BookingDetailsPage';
import { TechnicianDashboardPage } from './pages/technician/TechnicianDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Public pages */}
            <Route path="/" element={<HomePage />} />
            <Route path="/technicians" element={<FindTechniciansPage />} />
            <Route path="/technicians/:id" element={<TechnicianProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Auth pages */}
            <Route path="/customer/register" element={<CustomerRegisterPage />} />
            <Route path="/customer/login" element={<CustomerLoginPage />} />
            <Route path="/technician/register" element={<TechnicianRegisterPage />} />
            <Route path="/technician/login" element={<TechnicianLoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Customer protected pages */}
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/book"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <RepairRequestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/book/:technicianId"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <RepairRequestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/:id"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <BookingDetailsPage />
                </ProtectedRoute>
              }
            />

            {/* Technician protected pages */}
            <Route
              path="/technician/dashboard"
              element={
                <ProtectedRoute allowedRoles={['technician']}>
                  <TechnicianDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Admin protected pages */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
