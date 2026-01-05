import { Routes, Route } from 'react-router-dom'
import { ProtectedRoute, AdminRoute, PublicRoute } from './router/ProtectedRoute'

// Layouts
import UserLayout from './components/layout/UserLayout'
import AdminLayout from './components/layout/AdminLayout'

// Public Pages
import HomePage from './pages/public/HomePage'
import LoginPage from './pages/public/LoginPage'
import HospitalsPage from './pages/public/HospitalsPage'
import EventsPage from './pages/public/EventsPage'
import TipsPage from './pages/public/TipsPage'
import BloodMarketPage from './pages/public/BloodMarketPage'
import NotFoundPage from './pages/public/NotFoundPage'

// User Pages
import UserHomePage from './pages/user/UserHomePage'
import ProfilePage from './pages/user/ProfilePage'
import AppointmentsPage from './pages/user/AppointmentsPage'
import BenefitsPage from './pages/user/BenefitsPage'
import HistoryPage from './pages/user/HistoryPage'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminHospitals from './pages/admin/AdminHospitals'
import AdminEvents from './pages/admin/AdminEvents'
import AdminDonations from './pages/admin/AdminDonations'
import AdminTips from './pages/admin/AdminTips'
import AdminTestimonials from './pages/admin/AdminTestimonials'
import AdminUsers from './pages/admin/AdminUsers'
import AdminNewsletter from './pages/admin/AdminNewsletter'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/hospitals" element={<HospitalsPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/tips" element={<TipsPage />} />
      <Route path="/blood-market" element={<BloodMarketPage />} />
      
      {/* Auth Route */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />

      {/* Protected User Routes */}
      <Route
        path="/user"
        element={
          <ProtectedRoute>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<UserHomePage />} />
        <Route path="home" element={<UserHomePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="benefits" element={<BenefitsPage />} />
        <Route path="history" element={<HistoryPage />} />
      </Route>

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="hospitals" element={<AdminHospitals />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="donations" element={<AdminDonations />} />
        <Route path="tips" element={<AdminTips />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="newsletter" element={<AdminNewsletter />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App