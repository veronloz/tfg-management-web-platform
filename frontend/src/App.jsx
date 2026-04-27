import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import ProposalList from './pages/ProposalList';
import ProposalDetail from './pages/ProposalDetail';
import CreateProposal from './pages/CreateProposal';
import MyProposals from './pages/MyProposals';
import PendingProposals from './pages/PendingProposals';
import Dashboard from './pages/Dashboard';
import BrowseAvailable from './pages/BrowseAvailable';

function Home() {
  const { user } = useAuth();

  const shortcutsByRole = {
    STUDENT: [
      { to: '/proposals', label: 'Browse proposals' },
      { to: '/proposals/new', label: 'Create a proposal' },
      { to: '/my-proposals', label: 'My proposals' }
    ],
    PROFESSOR: [
      { to: '/proposals/available', label: 'Browse proposals' },
      { to: '/proposals/new', label: 'Offer a proposal' },
      { to: '/my-proposals', label: 'My proposals' }
    ],
    COORDINATOR: [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/pending-proposals', label: 'Pending validations' },
      { to: '/proposals', label: 'All proposals' }
    ]
  };

  const shortcuts = shortcutsByRole[user.role] || [];

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <h1>Welcome, {user.firstName}!</h1>
      <p style={{ color: '#666', marginBottom: '24px' }}>
        You are signed in as <strong>{user.role}</strong>. Pick where to start:
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
        {shortcuts.map((s) => (
          <Link
            key={s.to}
            to={s.to}
            style={{
              padding: '20px',
              backgroundColor: 'white',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              textDecoration: 'none',
              color: '#1a1a2e',
              fontWeight: 'bold',
              textAlign: 'center'
            }}
          >
            {s.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />

      {/* Protected routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout><Home /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/proposals" element={
        <ProtectedRoute>
          <Layout><ProposalList /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/proposals/new" element={
        <ProtectedRoute>
          <Layout><CreateProposal /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/proposals/available" element={
        <ProtectedRoute allowedRoles={['PROFESSOR']}>
          <Layout><BrowseAvailable /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/proposals/:id" element={
        <ProtectedRoute>
          <Layout><ProposalDetail /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/my-proposals" element={
        <ProtectedRoute>
          <Layout><MyProposals /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/pending-proposals" element={
        <ProtectedRoute allowedRoles={['COORDINATOR']}>
          <Layout><PendingProposals /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['COORDINATOR']}>
          <Layout><Dashboard /></Layout>
        </ProtectedRoute>
      } />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}