import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import styles from './Layout.module.css';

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
      <nav className={styles.nav}>
        <Link to="/" className={styles.brand}>
          {t('nav.appName')}
        </Link>

        {isAuthenticated && (
          <div className={styles.navLinks}>
            <Link to="/proposals" className={styles.navLink}>
              {t('nav.proposals')}
            </Link>

            <Link to="/my-proposals" className={styles.navLink}>
              {t('nav.myProposals')}
            </Link>

            {user.role === 'COORDINATOR' && (
              <>
                <Link to="/pending-proposals" className={styles.navLink}>
                  {t('nav.pending')}
                </Link>
                <Link to="/dashboard" className={styles.navLink}>
                  {t('nav.dashboard')}
                </Link>
              </>
            )}

            <span className={styles.userInfo}>
              {user.firstName} ({t(`role.${user.role}`)})
            </span>

            <button onClick={handleLogout} className={styles.logoutBtn}>
              {t('nav.logout')}
            </button>
          </div>
        )}
      </nav>

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
