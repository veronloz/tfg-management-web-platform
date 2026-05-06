import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/dashboard');
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!stats) return null;

  const cardStyle = {
    padding: '24px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    textAlign: 'center'
  };

  const numberStyle = { fontSize: '36px', fontWeight: 'bold', margin: '8px 0' };
  const labelStyle = { color: '#666', fontSize: '14px' };

  const cards = [
    {
      label: 'Pending proposals',
      value: stats.pendingProposals,
      color: '#f0ad4e',
      link: '/pending-proposals'
    },
    {
      label: 'Proposals without tutor',
      value: stats.withoutTutorProposals,
      color: '#5bc0de',
      link: '/proposals?status=WITHOUT_TUTOR'
    },
    {
      label: 'Registered students',
      value: stats.registeredStudents,
      color: '#0275d8',
      link: ' /registered-students'
    },
    {
      label: 'Registered teachers',
      value: stats.registeredTeachers,
      color: '#29d802',
      link: null
    }
  ];

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Dashboard</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '16px' }}>
        {cards.map((card) => {
          const content = (
            <div style={{ ...cardStyle, borderTop: `4px solid ${card.color}` }}>
              <p style={labelStyle}>{card.label}</p>
              <p style={{ ...numberStyle, color: card.color }}>{card.value}</p>
            </div>
          );
          return card.link ? (
            <Link
              key={card.label}
              to={card.link}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {content}
            </Link>
          ) : (
            <div key={card.label}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
