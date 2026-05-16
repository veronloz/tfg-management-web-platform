import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './Dashboard.module.css';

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
  if (error) return <p className={styles.error}>{error}</p>;
  if (!stats) return null;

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
      link: '/proposals?status=OPEN_FOR_TUTORING'
    },
    {
      label: 'Registered students',
      value: stats.registeredStudents,
      color: '#0275d8',
      link: '/registered-students'
    },
    {
      label: 'Registered professors',
      value: stats.registeredProfessors,
      color: '#29d802',
      link: '/registered-professors'
    }
  ];

  return (
    <div>
      <h1 className={styles.heading}>Dashboard</h1>

      <div className={styles.grid}>
        {cards.map((card) => {
          const content = (
            <div className={styles.card} style={{ borderTop: `4px solid ${card.color}` }}>
              <p className={styles.cardLabel}>{card.label}</p>
              <p className={styles.cardNumber} style={{ color: card.color }}>{card.value}</p>
            </div>
          );
          return card.link ? (
            <Link
              key={card.label}
              to={card.link}
              className={styles.cardLink}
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
