import { Route, Routes, useLocation } from 'react-router-dom';

// Layout components
import AdminLayout from './components/layout/AdminLayout';
import Header from './components/layout/Header';

// Public pages (no auth required)
import Checkout from './pages/public/Checkout';
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Pricing from './pages/public/Pricing';
import Register from './pages/public/Register';
import Result from './pages/public/Result';

// User pages (auth required)
import Dashboard from './pages/user/Dashboard';
import History from './pages/user/History';
import Profile from './pages/user/Profile';

// Admin pages
import AdminCorpus from './pages/admin/Corpus';
import AdminDashboard from './pages/admin/Dashboard';
import AdminPayments from './pages/admin/Payments';
import AdminPlans from './pages/admin/Plans';
import AdminSettings from './pages/admin/Settings';
import AdminUsers from './pages/admin/Users';


// Protected Route
import ProtectedRoute from './components/layout/ProtectedRoute';

// ... existing imports

function App() {
  const location = useLocation();
  
  // Hide main header/nav on admin routes - admin has its own sidebar
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="app min-h-screen bg-surface-50 font-sans text-gray-900">
      {/* Only show main Header for non-admin routes */}
      {!isAdminRoute && <Header />}
      
      <main className="animate-fade-in">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/result/:checkId" element={<Result />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/checkout/:planId" element={<Checkout />} />
          
          {/* User Routes (Protected) */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/history" 
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin Routes (Super Protected) */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowAdminOnly={true}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="plans" element={<AdminPlans />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="corpus" element={<AdminCorpus />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}

export default App;
