import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import styles from './Layout.module.css';

const NAV_ITEMS = {
  STUDENT: [
    { to: '/proposals/available-for-selection', icon: 'pi-search', labelKey: 'nav.explore' },
    { to: '/proposals/new', icon: 'pi-plus', labelKey: 'nav.create' },
    { to: '/my-proposals', icon: 'pi-list', labelKey: 'nav.myProposals' },
  ],
  PROFESSOR: [
    { to: '/proposals/available', icon: 'pi-search', labelKey: 'nav.explore' },
    { to: '/proposals/new', icon: 'pi-plus', labelKey: 'nav.create' },
    { to: '/my-proposals', icon: 'pi-list', labelKey: 'nav.myProposals' },
  ],
  COORDINATOR: [
    { to: '/dashboard', icon: 'pi-chart-bar', labelKey: 'nav.dashboard' },
    { to: '/pending-proposals', icon: 'pi-clock', labelKey: 'nav.pending' },
    { to: '/proposals', icon: 'pi-book', labelKey: 'nav.allProposals' },
    { to: '/registered-students', icon: 'pi-users', labelKey: 'nav.students' },
    { to: '/registered-professors', icon: 'pi-user', labelKey: 'nav.professors' },
  ],
};

export default function Layout({ children }) {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const items = isAuthenticated ? (NAV_ITEMS[user.role] ?? []) : [];

  return (
    <div>
      <nav className={styles.nav}>
        <NavLink to="/" className={styles.brand}>
          {t('nav.appName')}
        </NavLink>

        {isAuthenticated && (
          <div className={styles.navLinks}>
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? `${styles.navItem} ${styles.navItemActive}` : styles.navItem
                }
              >
                <i className={`pi ${item.icon}`} />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            ))}

            <span className={styles.userInfo}>
              {user.firstName} | {t(`role.${user.role}`)}
            </span>

            <button onClick={handleLogout} className={styles.logoutBtn} title={t('nav.logout')}>
              <i className="pi pi-sign-out" />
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
