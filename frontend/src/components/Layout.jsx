import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', backgroundColor: '#1a1a2e', color: 'white' }}>
        <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold', fontSize: '18px' }}>
          {t('nav.appName')}
        </Link>

        {isAuthenticated && (
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <Link to="/proposals" style={{ color: 'white', textDecoration: 'none' }}>
              {t('nav.proposals')}
            </Link>

            <Link to="/my-proposals" style={{ color: 'white', textDecoration: 'none' }}>
              {t('nav.myProposals')}
            </Link>

            {user.role === 'COORDINATOR' && (
              <>
                <Link to="/pending-proposals" style={{ color: 'white', textDecoration: 'none' }}>
                  {t('nav.pending')}
                </Link>
                <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none' }}>
                  {t('nav.dashboard')}
                </Link>
              </>
            )}

            <span style={{ color: '#aaa', fontSize: '14px' }}>
              {user.firstName} ({t(`role.${user.role}`)})
            </span>

            <button onClick={handleLogout} style={{ background: 'none', border: '1px solid white', color: 'white', padding: '4px 12px', borderRadius: '4px', cursor: 'pointer' }}>
              {t('nav.logout')}
            </button>
          </div>
        )}
      </nav>

      <main style={{ padding: '24px' }}>
        {children}
      </main>
    </div>
  );
}