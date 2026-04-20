import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', backgroundColor: '#1a1a2e', color: 'white' }}>
        <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold', fontSize: '18px' }}>
          TFG Platform
        </Link>

        {isAuthenticated && (
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <Link to="/proposals" style={{ color: 'white', textDecoration: 'none' }}>
              Proposals
            </Link>

            <Link to="/my-proposals" style={{ color: 'white', textDecoration: 'none' }}>
              My Proposals
            </Link>

            {user.role === 'COORDINATOR' && (
              <>
                <Link to="/pending-proposals" style={{ color: 'white', textDecoration: 'none' }}>
                  Pending
                </Link>
                <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none' }}>
                  Dashboard
                </Link>
              </>
            )}

            <span style={{ color: '#aaa', fontSize: '14px' }}>
              {user.firstName} ({user.role})
            </span>

            <button onClick={handleLogout} style={{ background: 'none', border: '1px solid white', color: 'white', padding: '4px 12px', borderRadius: '4px', cursor: 'pointer' }}>
              Logout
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