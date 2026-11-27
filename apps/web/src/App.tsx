import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { AgendaPage } from './pages/AgendaPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { AuditPage } from './pages/AuditPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { ClinicalRecordPage } from './pages/ClinicalRecordPage';
import { ConsultationsPage } from './pages/ConsultationsPage';
import { DispensingPage } from './pages/DispensingPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { FacilitiesAdminPage } from './pages/FacilitiesAdminPage';
import { ForbiddenPage } from './pages/ForbiddenPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { ImagingPage } from './pages/ImagingPage';
import { InventoryPage } from './pages/InventoryPage';
import { LaboratoryPage } from './pages/LaboratoryPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { NursingPage } from './pages/NursingPage';
import { OrdersPage } from './pages/OrdersPage';
import { PatientProfilePage } from './pages/PatientProfilePage';
import { PatientsPage } from './pages/PatientsPage';
import { PharmacyPage } from './pages/PharmacyPage';
import { PrescriptionsPage } from './pages/PrescriptionsPage';
import { ProfilePage } from './pages/ProfilePage';
import { UsersAdminPage } from './pages/UsersAdminPage';

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Routes>
          <Route path="/bienvenida" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/recuperar-contrasena" element={<ForgotPasswordPage />} />
          <Route path="/403" element={<ForbiddenPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute redirectTo="/bienvenida">
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<HomePage />} />
            <Route path="perfil" element={<ProfilePage />} />
            <Route path="pacientes" element={<PatientsPage />} />
            <Route path="pacientes/:patientId" element={<PatientProfilePage />} />
            <Route path="citas" element={<AppointmentsPage />} />
            <Route path="agenda" element={<AgendaPage />} />
            <Route path="historia-clinica" element={<ClinicalRecordPage />} />
            <Route path="consultas" element={<ConsultationsPage />} />
            <Route path="ordenes" element={<OrdersPage />} />
            <Route path="prescripciones" element={<PrescriptionsPage />} />
            <Route path="admisiones" element={<AdmissionsPage />} />
            <Route path="urgencias" element={<EmergencyPage />} />
            <Route path="farmacia" element={<PharmacyPage />} />
            <Route path="farmacia/dispensacion" element={<DispensingPage />} />
            <Route path="enfermeria" element={<NursingPage />} />
            <Route path="laboratorio" element={<LaboratoryPage />} />
            <Route path="imagenologia" element={<ImagingPage />} />
            <Route path="inventario" element={<InventoryPage />} />
            <Route path="certificados" element={<CertificatesPage />} />
            <Route path="notificaciones" element={<NotificationsPage />} />
            <Route path="auditoria" element={<AuditPage />} />
            <Route
              path="usuarios"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <UsersAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="estructura-fisica"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <FacilitiesAdminPage />
                </ProtectedRoute>
              }
            />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </ErrorBoundary>
  );
}
