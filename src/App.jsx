import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { Layout } from './components/layout/Layout.jsx';

const lazyPage = (importer, exportName) =>
  lazy(() => importer().then((module) => ({ default: module[exportName] })));

// Pages (code-split with React.lazy)
const DashboardPage = lazyPage(() => import('./pages/DashboardPage.jsx'), 'DashboardPage');
const DoctorsPage = lazyPage(() => import('./pages/DoctorsPage.jsx'), 'DoctorsPage');
const DoctorProfilePage = lazyPage(() => import('./pages/DoctorProfilePage.jsx'), 'DoctorProfilePage');
const PatientsPage = lazyPage(() => import('./pages/PatientsPage.jsx'), 'PatientsPage');
const PatientProfilePage = lazyPage(() => import('./pages/PatientProfilePage.jsx'), 'PatientProfilePage');
const AppointmentsPage = lazyPage(() => import('./pages/AppointmentsPage.jsx'), 'AppointmentsPage');
const BookingPage = lazyPage(() => import('./pages/BookingPage.jsx'), 'BookingPage');
const BookingSuccessPage = lazyPage(() => import('./pages/BookingSuccessPage.jsx'), 'BookingSuccessPage');
const PrescriptionsListPage = lazyPage(() => import('./pages/PrescriptionsListPage.jsx'), 'PrescriptionsListPage');
const PrescriptionFormPage = lazyPage(() => import('./pages/PrescriptionFormPage.jsx'), 'PrescriptionFormPage');
const PrescriptionDetailsPage = lazyPage(() => import('./pages/PrescriptionDetailsPage.jsx'), 'PrescriptionDetailsPage');
const FollowUpsPage = lazyPage(() => import('./pages/FollowUpsPage.jsx'), 'FollowUpsPage');
const TeleconsultationPage = lazyPage(() => import('./pages/TeleconsultationPage.jsx'), 'TeleconsultationPage');
const MessagesPage = lazyPage(() => import('./pages/MessagesPage.jsx'), 'MessagesPage');
const BackupPage = lazyPage(() => import('./pages/BackupPage.jsx'), 'BackupPage');

// Syllabus Topic Mini Projects & Features
const DoctorPortfolioPage = lazyPage(() => import('./pages/DoctorPortfolioPage.jsx'), 'DoctorPortfolioPage');
const PharmacyStorePage = lazyPage(() => import('./pages/PharmacyStorePage.jsx'), 'PharmacyStorePage');
const RegistrationPage = lazyPage(() => import('./pages/RegistrationPage.jsx'), 'RegistrationPage');

function PageFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-20 text-slate-500"
    >
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-sm font-medium">Loading page...</p>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <AppProvider>
          <BrowserRouter>
            <Suspense fallback={<PageFallback />}>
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
