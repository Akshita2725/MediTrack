import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { Layout } from './components/layout/Layout.jsx';
import { PageLoader } from './components/common/PageLoader.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';

// Helper to lazily load named page exports cleanly
const lazyNamed = (importFn, exportName) =>
  lazy(() => importFn().then((module) => ({ default: module[exportName] })));

// Code-split secondary & clinical workflow pages
const DoctorsPage = lazyNamed(() => import('./pages/DoctorsPage.jsx'), 'DoctorsPage');
const DoctorProfilePage = lazyNamed(() => import('./pages/DoctorProfilePage.jsx'), 'DoctorProfilePage');
const PatientsPage = lazyNamed(() => import('./pages/PatientsPage.jsx'), 'PatientsPage');
const PatientProfilePage = lazyNamed(() => import('./pages/PatientProfilePage.jsx'), 'PatientProfilePage');
const AppointmentsPage = lazyNamed(() => import('./pages/AppointmentsPage.jsx'), 'AppointmentsPage');
const BookingPage = lazyNamed(() => import('./pages/BookingPage.jsx'), 'BookingPage');
const BookingSuccessPage = lazyNamed(() => import('./pages/BookingSuccessPage.jsx'), 'BookingSuccessPage');
const PrescriptionsListPage = lazyNamed(() => import('./pages/PrescriptionsListPage.jsx'), 'PrescriptionsListPage');
const PrescriptionFormPage = lazyNamed(() => import('./pages/PrescriptionFormPage.jsx'), 'PrescriptionFormPage');
const PrescriptionDetailsPage = lazyNamed(() => import('./pages/PrescriptionDetailsPage.jsx'), 'PrescriptionDetailsPage');
const FollowUpsPage = lazyNamed(() => import('./pages/FollowUpsPage.jsx'), 'FollowUpsPage');
const TeleconsultationPage = lazyNamed(() => import('./pages/TeleconsultationPage.jsx'), 'TeleconsultationPage');
const MessagesPage = lazyNamed(() => import('./pages/MessagesPage.jsx'), 'MessagesPage');
const BackupPage = lazyNamed(() => import('./pages/BackupPage.jsx'), 'BackupPage');
const DoctorPortfolioPage = lazyNamed(() => import('./pages/DoctorPortfolioPage.jsx'), 'DoctorPortfolioPage');
const PharmacyStorePage = lazyNamed(() => import('./pages/PharmacyStorePage.jsx'), 'PharmacyStorePage');
const RegistrationPage = lazyNamed(() => import('./pages/RegistrationPage.jsx'), 'RegistrationPage');

export default function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <AppProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="/doctors" element={<DoctorsPage />} />
                  <Route path="/doctors-on-duty" element={<DoctorsPage />} />
                  <Route path="/doctors/on-duty" element={<DoctorsPage />} />
                  <Route path="/duty" element={<DoctorsPage />} />
                  <Route path="/on-duty" element={<DoctorsPage />} />
                  <Route path="/doctor/:id" element={<DoctorProfilePage />} />
                  <Route path="/patients" element={<PatientsPage />} />
                  <Route path="/patient/:id" element={<PatientProfilePage />} />
                  <Route path="/appointments" element={<AppointmentsPage />} />
                  <Route path="/book" element={<BookingPage />} />
                  <Route path="/book/success" element={<BookingSuccessPage />} />
                  <Route path="/booking-success" element={<BookingSuccessPage />} />
                  <Route path="/prescriptions" element={<PrescriptionsListPage />} />
                  <Route path="/prescriptions/new" element={<PrescriptionFormPage />} />
                  <Route path="/prescriptions/:id" element={<PrescriptionDetailsPage />} />
                  <Route path="/follow-ups" element={<FollowUpsPage />} />
                  <Route path="/teleconsult" element={<TeleconsultationPage />} />
                  <Route path="/teleconsultation" element={<TeleconsultationPage />} />
                  <Route path="/messages" element={<MessagesPage />} />
                  <Route path="/backup" element={<BackupPage />} />

                  {/* Doctor Credentials, Bio & Portfolio Routes */}
                  <Route path="/portfolio" element={<DoctorPortfolioPage />} />
                  <Route path="/portfolio/:id" element={<DoctorPortfolioPage />} />
                  <Route path="/credentials" element={<DoctorPortfolioPage />} />
                  <Route path="/credentials/:id" element={<DoctorPortfolioPage />} />
                  <Route path="/mycredentials" element={<DoctorPortfolioPage />} />
                  <Route path="/mycredentials/:id" element={<DoctorPortfolioPage />} />
                  <Route path="/bio" element={<DoctorPortfolioPage />} />
                  <Route path="/bio/:id" element={<DoctorPortfolioPage />} />
                  <Route path="/doctor/:id/credentials" element={<DoctorPortfolioPage />} />
                  <Route path="/doctor/:id/bio" element={<DoctorPortfolioPage />} />
                  <Route path="/pharmacy" element={<PharmacyStorePage />} />
                  <Route path="/pharmacy-store" element={<PharmacyStorePage />} />
                  <Route path="/store" element={<PharmacyStorePage />} />
                  <Route path="/register" element={<RegistrationPage />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AppProvider>
      </CartProvider>
    </ToastProvider>
  );
}
