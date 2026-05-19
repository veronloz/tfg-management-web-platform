import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useTranslation } from 'react-i18next';
import ProtectedRoute from './components/ProtectedRoute';
import styles from './App.module.css';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import ProposalList from './pages/ProposalList';
import ProposalDetail from './pages/ProposalDetail';
import CreateProposal from './pages/CreateProposal';
import EditProposal from './pages/EditProposal';
import MyProposals from './pages/MyProposals';
import PendingProposals from './pages/PendingProposals';
import Dashboard from './pages/Dashboard';
import RegisteredStudents from './pages/RegisteredStudents';
import RegisteredProfessors from './pages/RegisteredProfessors';
import BrowseAvailable from './pages/BrowseAvailable';
import BrowseAvailableStudent from './pages/BrowseAvailableStudent';

function Home() {
  const { user } = useAuth();
  const { t } = useTranslation();

  const shortcutsByRole = {
    STUDENT: [
      { to: '/proposals/available-for-selection', label: t('home.exploreProposals') },
      { to: '/proposals/new', label: t('home.createProposal') },
      { to: '/my-proposals', label: t('home.myProposals') }
    ],
    PROFESSOR: [
      { to: '/proposals/available', label: t('home.exploreProposals') },
      { to: '/proposals/new', label: t('home.createProposal') },
      { to: '/my-proposals', label: t('home.myProposals') }
    ],
    COORDINATOR: [
      { to: '/dashboard', label: t('home.dashboard') },
      { to: '/pending-proposals', label: t('home.pendingValidation') },
      { to: '/proposals', label: t('home.allProposals') }
    ]
  };

  const shortcuts = shortcutsByRole[user.role] || [];

  return (
    <div className={styles.home}>
      <h1>{t("home.welcome", { firstName: user.firstName })}!</h1>
      <p className={styles.subtitle}>
        {t("home.signedInAs", { role: t(`role.${user.role}`) })} {t("home.getStarted")}
      </p>

      <div className={styles.shortcutGrid}>
        {shortcuts.map((s) => (
          <Link
            key={s.to}
            to={s.to}
            className={styles.shortcutCard}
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
      <Route path="/proposals/available-for-selection" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <Layout><BrowseAvailableStudent /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/proposals/available" element={
        <ProtectedRoute allowedRoles={['PROFESSOR']}>
          <Layout><BrowseAvailable /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/proposals/:id/edit" element={
        <ProtectedRoute allowedRoles={['STUDENT']}>
          <Layout><EditProposal /></Layout>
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
      <Route path="/registered-students" element={
        <ProtectedRoute allowedRoles={['COORDINATOR']}>
          <Layout><RegisteredStudents /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/registered-professors" element={
        <ProtectedRoute allowedRoles={['COORDINATOR']}>
          <Layout><RegisteredProfessors /></Layout>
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