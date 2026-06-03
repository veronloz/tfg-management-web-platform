import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportError, setExportError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/dashboard');
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.error || t('dashboard.loadError'));
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [t]);

  if (loading) return <p>{t('dashboard.loading')}</p>;
  if (error) return <p className={styles.error}>{error}</p>;
  if (!stats) return null;

  const downloadExcel = async () => {
    try {
      const res = await api.get('/dashboard/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'assignacions_tfg.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err.response?.data?.error || t('dashboard.exportError'));
    }
  };

  const cards = [
    {
      label: t('dashboard.pendingProposals'),
      value: stats.pendingProposals,
      color: '#f0ad4e',
      icon: 'pi-clock',
      link: '/pending-proposals'
    },
    {
      label: t('dashboard.withoutTutorProposals'),
      value: stats.withoutTutorProposals,
      color: '#5bc0de',
      icon: 'pi-user-minus',
      link: '/proposals?status=OPEN_FOR_TUTORING'
    },
    {
      label: t('dashboard.registeredStudents'),
      value: stats.registeredStudents,
      color: '#0275d8',
      icon: 'pi-users',
      link: '/registered-students'
    },
    {
      label: t('dashboard.registeredProfessors'),
      value: stats.registeredProfessors,
      color: '#29d802',
      icon: 'pi-user',
      link: '/registered-professors'
    }
  ];

  return (
    <div>
      <div className={styles.headingContainer}>
        <h1 className={styles.heading}>{t('dashboard.title')}</h1>
        <button className={styles.exportButton} onClick={downloadExcel}>
          <i className="pi pi-download" />
          {t('dashboard.exportExcel')}
        </button>
      </div>
      {exportError && <p className={styles.exportError}>{exportError}</p>}

      <div className={styles.grid}>
        {cards.map((card) => {
          const content = (
            <div className={styles.card} style={{ borderTop: `4px solid ${card.color}` }}>
              <i className={`pi ${card.icon} ${styles.cardIcon}`} style={{ color: card.color }} />
              <p className={styles.cardNumber} style={{ color: card.color }}>{card.value}</p>
              <p className={styles.cardLabel}>{card.label}</p>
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
